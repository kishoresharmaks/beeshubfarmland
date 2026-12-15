import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const rootDir = process.cwd();
const outDir = path.join(rootDir, '.tmp-tests');
const tscScript = path.join(rootDir, 'node_modules', 'typescript', 'bin', 'tsc');

try {
  fs.rmSync(outDir, { recursive: true, force: true });

  execFileSync(
    process.execPath,
    [
      tscScript,
      '--outDir',
      outDir,
      '--rootDir',
      rootDir,
      '--module',
      'commonjs',
      '--moduleResolution',
      'node',
      '--target',
      'ES2020',
      '--esModuleInterop',
      '--skipLibCheck',
      '--noEmit',
      'false',
      path.join(rootDir, 'tests', 'sitemap.test.ts'),
    ],
    { stdio: 'inherit' }
  );

  execFileSync(
    process.execPath,
    ['--test', path.join(outDir, 'tests', 'sitemap.test.js')],
    { stdio: 'inherit' }
  );
} finally {
  fs.rmSync(outDir, { recursive: true, force: true });
}
