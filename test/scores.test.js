import assert from 'node:assert/strict';
import test from 'node:test';
import { clearBestScores } from '../src/scores.js';

test('clears scores across chart versions even when storage reorders its keys', t => {
  const entries = new Map([
    ['neurotap:best:soft-signal:easy', '120'],
    ['neurotap:best:overclock:hard:v2', '300'],
    ['neurotap:language', 'en'],
    ['neurotap:best:overclock:hard:v3', '400'],
    ['another-app:score', '50'],
  ]);
  const keys = [...entries.keys()];
  const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      get length() { return keys.length; },
      key: index => keys[index] ?? null,
      removeItem(key) {
        entries.delete(key);
        keys.splice(keys.indexOf(key), 1);
        keys.reverse();
      },
    },
  });
  t.after(() => {
    if (original) Object.defineProperty(globalThis, 'localStorage', original);
    else delete globalThis.localStorage;
  });

  clearBestScores();
  assert.deepEqual([...entries.keys()], ['neurotap:language', 'another-app:score']);
});
