import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import test from 'node:test';

test('AIReading consumes the astrology text stream with the matching protocol', async () => {
  const [route, component] = await Promise.all([
    readFile(new URL('../app/api/astrology/read/route.ts', import.meta.url), 'utf8'),
    readFile(new URL('../components/AIReading.tsx', import.meta.url), 'utf8'),
  ]);

  assert.match(route, /toTextStreamResponse\(\)/);
  assert.match(component, /streamProtocol:\s*['"]text['"]/);
});
