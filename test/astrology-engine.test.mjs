import { execFileSync } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import test from 'node:test';

function loadEngine() {
  const outDir = mkdtempSync(join(tmpdir(), 'astrology-engine-'));
  execFileSync(
    process.execPath,
    [
      'node_modules/typescript/bin/tsc',
      'lib/astrology/engine.ts',
      '--target',
      'es2020',
      '--module',
      'commonjs',
      '--outDir',
      outDir,
      '--skipLibCheck',
      '--esModuleInterop',
    ],
    { stdio: 'pipe' },
  );

  return createRequire(import.meta.url)(join(outDir, 'engine.js'));
}

test('places the Sun in Aquarius for February 13 1980', () => {
  const { generateChart } = loadEngine();

  const chart = generateChart(new Date('1980-02-13T12:00:00Z'), 31.23, 121.47);

  assert.equal(chart.Sun.zodiac, 'Aquarius');
});
