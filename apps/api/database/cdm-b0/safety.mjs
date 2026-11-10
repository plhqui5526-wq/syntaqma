// B0 tooling only. No application route imports this module.
import { randomBytes } from 'node:crypto';
import {
  databaseUrl,
  openDatabase,
  openTestDatabase,
  quoteIdentifier,
} from '../connection.mjs';

const owned = new WeakMap();
export const scratchPattern = /^syntaqma_b0_[a-f0-9]{20}$/;

export async function identity(connection) {
  const [[row]] = await connection.query(
    'SELECT @@server_uuid AS server, DATABASE() AS name',
  );
  return { server: row.server, name: row.name.toLowerCase() };
}

export function assertDifferent(source, target) {
  if (
    source.server === target.server &&
    source.name.toLowerCase() === target.name.toLowerCase()
  )
    throw new Error(
      'B0 refuses an application database as a restore/test target.',
    );
}

// Create a NEW randomly named schema. Existing application and configured test
// schemas are never cleared. CREATE without IF NOT EXISTS proves ownership.
export async function createScratch(
  applicationUrl = databaseUrl(),
  delegated = false,
) {
  const application = await openDatabase(applicationUrl);
  let control;
  try {
    const source = await identity(application);
    control = await openTestDatabase();
    const controlIdentity = await identity(control);
    const name = 'syntaqma_b0_' + randomBytes(10).toString('hex');
    assertDifferent(source, { server: controlIdentity.server, name });
    try {
      await control.query(
        `CREATE DATABASE ${quoteIdentifier(name)} CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`,
      );
    } catch (error) {
      if (
        ![
          'ER_DBACCESS_DENIED_ERROR',
          'ER_ACCESS_DENIED_ERROR',
          'ER_SPECIFIC_ACCESS_DENIED_ERROR',
        ].includes(error.code)
      )
        throw error;
      // Least-privilege fallback: exclusively own an ALREADY EMPTY configured
      // test schema. Never clear an occupied schema, and never drop this DB.
      assertDifferent(source, controlIdentity);
      const [[lock]] = await control.execute(
        'SELECT GET_LOCK(?,0) AS acquired',
        ['syntaqma:b0-test'],
      );
      if (Number(lock.acquired) !== 1)
        throw new Error('B0 configured test schema is in use.');
      let foundation = false;
      try {
        if (!delegated) {
          const [[f]] = await control.execute(
            'SELECT GET_LOCK(?,0) AS acquired',
            ['syntaqma:foundation-test'],
          );
          if (Number(f.acquired) !== 1)
            throw new Error(
              'Configured test schema is in use by another test.',
            );
          foundation = true;
        }
        const [[count]] = await control.execute(
          'SELECT COUNT(*) AS total FROM information_schema.TABLES WHERE TABLE_SCHEMA=?',
          [controlIdentity.name],
        );
        if (Number(count.total))
          throw new Error(
            'Configured test schema is not empty; B0 refuses to clear it.',
          );
        const targetUrl = new URL(
          process.env.TEST_DATABASE_URL ?? process.env.SHADOW_DATABASE_URL,
        );
        const capability = {
          connection: control,
          name: controlIdentity.name,
          url: targetUrl,
        };
        owned.set(capability, {
          source,
          target: controlIdentity,
          control,
          closed: false,
          existing: true,
          foundation,
          delegated,
          allowedTables: new Set(),
        });
        control = null;
        return capability;
      } catch (failure) {
        if (foundation)
          await control.execute('SELECT RELEASE_LOCK(?)', [
            'syntaqma:foundation-test',
          ]);
        await control.execute('SELECT RELEASE_LOCK(?)', ['syntaqma:b0-test']);
        throw failure;
      }
    }
    const targetUrl = new URL(
      process.env.TEST_DATABASE_URL ?? process.env.SHADOW_DATABASE_URL,
    );
    targetUrl.pathname = '/' + name;
    const connection = await openDatabase(targetUrl);
    const actual = await identity(connection);
    assertDifferent(source, actual);
    if (actual.name !== name || actual.server !== controlIdentity.server)
      throw new Error('Scratch identity mismatch.');
    const capability = { connection, name, url: targetUrl };
    owned.set(capability, { source, target: actual, control, closed: false });
    control = null;
    return capability;
  } finally {
    await application.end();
    if (control) await control.end();
  }
}

export async function requireOwned(capability, empty = false) {
  const record = owned.get(capability);
  if (
    !record ||
    record.closed ||
    (!record.existing && !scratchPattern.test(capability.name))
  )
    throw new Error('B0 requires a scratch schema created by this process.');
  const actual = await identity(capability.connection);
  assertDifferent(record.source, actual);
  if (
    actual.server !== record.target.server ||
    actual.name !== record.target.name
  )
    throw new Error('Scratch connection was redirected.');
  if (empty) {
    const [[row]] = await capability.connection.execute(
      'SELECT COUNT(*) AS total FROM information_schema.TABLES WHERE TABLE_SCHEMA=?',
      [actual.name],
    );
    if (Number(row.total))
      throw new Error('Restore target must be empty; B0 never clears it.');
  }
  return record;
}

export async function closeScratch(capability) {
  const record = await requireOwned(capability);
  if (record.existing) {
    const [tables] = await capability.connection.execute(
      'SELECT TABLE_NAME FROM information_schema.TABLES WHERE TABLE_SCHEMA=?',
      [record.target.name],
    );
    try {
      assertCleanupTables(
        tables.map((t) => t.TABLE_NAME),
        record.allowedTables,
        record.delegated,
      );
      if (record.foundation) {
        const [[lock]] = await capability.connection.execute(
          'SELECT IS_USED_LOCK(?)=CONNECTION_ID() AS owned',
          ['syntaqma:foundation-test'],
        );
        if (Number(lock.owned) !== 1)
          throw new Error('Test ownership lock lost; refusing cleanup.');
      }
    } catch (error) {
      // A delegated legacy runner owns and cleans its own empty-checked tables.
      // If it never acquired the test lock, its opponent's tables must survive.
      if (record.foundation)
        await capability.connection.execute('SELECT RELEASE_LOCK(?)', [
          'syntaqma:foundation-test',
        ]);
      await capability.connection.execute('SELECT RELEASE_LOCK(?)', [
        'syntaqma:b0-test',
      ]);
      await capability.connection.end();
      record.closed = true;
      throw error;
    }
    await capability.connection.query('SET FOREIGN_KEY_CHECKS=0');
    try {
      for (const table of tables)
        await capability.connection.query(
          'DROP TABLE ' + quoteIdentifier(table.TABLE_NAME),
        );
    } finally {
      await capability.connection.query('SET FOREIGN_KEY_CHECKS=1');
    }
    if (record.foundation)
      await capability.connection.execute('SELECT RELEASE_LOCK(?)', [
        'syntaqma:foundation-test',
      ]);
    await capability.connection.execute('SELECT RELEASE_LOCK(?)', [
      'syntaqma:b0-test',
    ]);
    await capability.connection.end();
    record.closed = true;
    return;
  }
  // Only a schema whose creation succeeded in this process can reach this DDL.
  await capability.connection.end();
  await record.control.query(
    `DROP DATABASE ${quoteIdentifier(record.target.name)}`,
  );
  record.closed = true;
  await record.control.end();
}

export function assertCleanupTables(names, allowed, delegated = false) {
  if (delegated && names.length)
    throw new Error(
      'Delegated test left tables; parent refuses cleanup. Review manually.',
    );
  if (names.some((name) => !allowed.has(name.toLowerCase())))
    throw new Error(
      'Unexpected table in test schema: refusing all cleanup. Review manually.',
    );
}

// Only register tables a B0 operation is about to CREATE after the empty check.
// Unknown tables prevent cleanup, rather than being swept away.
export async function allowCreatedTables(capability, names) {
  const record = await requireOwned(capability);
  if (record.existing)
    for (const name of names) record.allowedTables.add(name.toLowerCase());
}
