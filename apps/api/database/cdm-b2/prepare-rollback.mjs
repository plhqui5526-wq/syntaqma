import { execFileSync } from 'node:child_process';
import { mkdir, writeFile, readFile, cp } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
const api = fileURLToPath(new URL('../../', import.meta.url));
const root = fileURLToPath(new URL('../../../../', import.meta.url));
const cache = new URL(
  '../../node_modules/.cache/b2-20261110/',
  import.meta.url,
);
await mkdir(cache, { recursive: true });
const revision = '46f62c3994a11f6792e81f23857ea7f4a0c7c276';
const files = execFileSync(
  'git',
  ['-C', root, 'ls-tree', '-r', '--name-only', revision, 'apps/api/src'],
  { encoding: 'utf8' },
)
  .trim()
  .split('\n');
const original = new URL('b1-original-' + Date.now() + '/', cache),
  release = new URL('b1-compatible-' + Date.now() + '/', cache);
await mkdir(original, { recursive: true });
for (const file of [
  ...files,
  'apps/api/package.json',
  'apps/api/tsconfig.json',
  'apps/api/tsconfig.build.json',
]) {
  const relative = file.slice('apps/api/'.length);
  const destination = new URL(relative, original);
  await mkdir(new URL('./', destination), { recursive: true });
  await writeFile(
    destination,
    execFileSync('git', ['-C', root, 'show', revision + ':' + file]),
  );
}
await cp(original, release, { recursive: true });
const patch = new URL('./rollback-b1-compat.patch', import.meta.url),
  env = { ...process.env, GIT_CEILING_DIRECTORIES: fileURLToPath(cache) };
for (const args of [
  ['apply', '--check', '-p3'],
  ['apply', '-p3'],
])
  execFileSync(
    'git',
    [
      '-c',
      'core.autocrlf=false',
      '-c',
      'core.eol=lf',
      '-C',
      fileURLToPath(release),
      ...args,
      fileURLToPath(patch),
    ],
    { env, stdio: 'pipe' },
  );
for (const directory of [original, release])
  execFileSync(
    process.execPath,
    [
      api + 'node_modules/typescript/lib/tsc.js',
      '-p',
      'tsconfig.build.json',
      '--incremental',
      'false',
      '--declaration',
      'false',
      '--sourceMap',
      'false',
    ],
    { cwd: fileURLToPath(directory), stdio: 'pipe' },
  );
const result = {
  baseRevision: revision,
  patchSha256: createHash('sha256')
    .update(await readFile(patch))
    .digest('hex'),
  buildPassed: true,
  unpatchedDist: new URL('dist/', original).href,
  dist: new URL('dist/', release).href,
};
await writeFile(
  new URL('rollback-manifest.json', cache),
  JSON.stringify(result, null, 2),
);
console.log(JSON.stringify(result));
