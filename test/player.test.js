import assert from 'node:assert/strict';
import test from 'node:test';
import { Player } from '../src/player.js';

test('scores a delayed camera frame at capture time, clamped to the resume offset', t => {
  t.mock.method(performance, 'now', () => 1000);
  const player = Object.assign(Object.create(Player.prototype), {
    context: { currentTime: 10.5 },
    source: {},
    startsAt: 10,
    offset: 4,
  });

  assert.equal(player.time, 4.5);
  assert.equal(player.timeAt(875), 4.375);
  assert.equal(player.timeAt(400), 4);
});
