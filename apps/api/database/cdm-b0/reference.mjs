import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { readMigrations } from '../schema.mjs';

export async function checkReference() {
  const lock = JSON.parse(
    await readFile(new URL('./reference-lock.json', import.meta.url), 'utf8'),
  );
  for (const [file, expected] of [
    [lock.cdmFile, lock.sha256],
    [lock.structureFile, lock.structureSha256],
  ]) {
    const bytes = await readFile(new URL(file, import.meta.url));
    if (createHash('sha256').update(bytes).digest('hex') !== expected)
      throw new Error(
        'Pinned CDM/reference checksum mismatch. No operation allowed.',
      );
  }
  const structure = JSON.parse(
    await readFile(new URL(lock.structureFile, import.meta.url), 'utf8'),
  );
  if (
    structure.entities.length !== 42 ||
    structure.entities.reduce((n, e) => n + e.attributes.length, 0) !== 225 ||
    structure.relationships.length !== 73
  )
    throw new Error('Pinned CDM structure count mismatch.');
  const migrations = await readMigrations();
  if (
    JSON.stringify(
      migrations
        .slice(0, lock.legacyMigrations.length)
        .map(({ name, checksum }) => ({ name, checksum })),
    ) !== JSON.stringify(lock.legacyMigrations)
  )
    throw new Error(
      'Legacy 001-011 SQL changed; populated upgrade baseline is invalid.',
    );
  return { lock, migrations };
}
