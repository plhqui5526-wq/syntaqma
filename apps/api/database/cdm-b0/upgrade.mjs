import { validateHistory } from '../migrate.mjs';
import { applySql } from '../schema.mjs';
import { capture, restore, assertForeignKeys } from './snapshot.mjs';
import { requireOwned, allowCreatedTables } from './safety.mjs';

// Future B1-B8 integration tests can import this after approval. No application
// connection is accepted. Nonempty upgrades must supply a step-specific oracle;
// table counts alone can never mark a changed schema as verified.
export async function rehearseUpgrade(
  target,
  legacySnapshot,
  baselineMigrations,
  pending,
  verify,
) {
  await requireOwned(target, true);
  if (pending.length && typeof verify !== 'function')
    throw new Error('A step-specific data/API/history verifier is required.');
  await restore(target, legacySnapshot);
  const c = target.connection;
  const [history] = await c.query(
    'SELECT name,checksum,appliedAt FROM `_SyntaqmaMigration` ORDER BY name',
  );
  const chain = [...baselineMigrations, ...pending];
  validateHistory(chain, history);
  if (history.length !== baselineMigrations.length)
    throw new Error('Legacy fixture migration boundary mismatch.');
  await allowCreatedTables(
    target,
    pending.flatMap((m) =>
      [...m.sql.matchAll(/CREATE TABLE `([^`]+)`/g)].map((match) => match[1]),
    ),
  );
  for (let i = 0; i < pending.length; i++) {
    const migration = pending[i];
    if (
      (i && migration.name <= pending[i - 1].name) ||
      migration.name <= baselineMigrations.at(-1).name
    )
      throw new Error('Candidate migrations must be appended and ordered.');
    // Same interrupted-DDL marker as the real migration runner. DDL is NOT
    // claimed to roll back; failure leaves only this disposable scratch affected.
    await c.execute(
      'INSERT INTO `_SyntaqmaMigration` (name,checksum) VALUES (?,?)',
      [migration.name, migration.checksum],
    );
    await applySql(c, migration.sql);
    await c.execute(
      'UPDATE `_SyntaqmaMigration` SET appliedAt=NOW(3) WHERE name=?',
      [migration.name],
    );
  }
  await assertForeignKeys(c);
  const after = await capture(c);
  const verification = verify
    ? await verify({ target, before: legacySnapshot, after })
    : { targetMigrationTestsRun: false };
  return { after, applied: pending.map((m) => m.name), verification };
}
