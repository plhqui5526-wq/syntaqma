import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const api = fileURLToPath(new URL('../../', import.meta.url));
execFileSync(
  process.execPath,
  [
    api + 'node_modules/typescript/lib/tsc.js',
    '-p',
    'tsconfig.build.json',
    '--outDir',
    'node_modules/.cache/b2-20261110/dist',
    '--incremental',
    'false',
    '--declaration',
    'false',
    '--sourceMap',
    'false',
  ],
  { cwd: api, stdio: 'inherit' },
);
await import('./prepare-rollback.mjs');
