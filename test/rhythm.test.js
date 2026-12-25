import assert from 'node:assert/strict';
import test from 'node:test';
import { createPinchTracker } from '../src/gestures.js';
import { Rhythm } from '../src/rhythm.js';

const level = { ms: 155 };
const mask = (...fingers) => [0, 1, 2, 3].map(index => fingers.includes(index));
const all = mask(0, 1, 2, 3);

test('a single note rejects all fingers even before the other taps are confirmed', () => {
  const rhythm = new Rhythm([{ time: 1, fingers: [0] }], level);
  const tracker = createPinchTracker();
  tracker.update([.6, .6, .6, .6]);

  const { taps, active, contacts } = tracker.update([.10, .28, .25, .25]);
  assert.deepEqual(taps, [0]);
  assert.deepEqual(active, mask(0));
  assert.deepEqual(contacts, all);
  assert.equal(rhythm.handleFrame(taps, 1, active, contacts), null);

  const next = tracker.update([.10, .28, .25, .25]);
  assert.equal(rhythm.handleFrame(next.taps, 1.04, next.active, next.contacts), null);
  assert.equal(rhythm.handleFrame([], 1.10, all), null);
  assert.equal(rhythm.advance(1.16, all), 'MISS');
  assert.equal(rhythm.score, 0);
});

test('an extra finger appearing on the next camera frame cancels a pending hit', () => {
  const rhythm = new Rhythm([{ time: 1, fingers: [0] }], level);
  rhythm.handleFrame([0], 1, mask(0));
  assert.equal(rhythm.handleFrame([1], 1.035, mask(0, 1)), null);
  assert.equal(rhythm.handleFrame([], 1.07, mask(0)), null);
  assert.equal(rhythm.score, 0);
});

test('a quick exact tap is judged using its original time and cannot score twice', () => {
  const rhythm = new Rhythm([{ time: 1, fingers: [2] }], level);
  rhythm.handleFrame([2], 1.14, mask(2));
  assert.equal(rhythm.advance(1.16, mask()), null);
  assert.equal(rhythm.handleFrame([], 1.20, mask()), 'GOOD');
  assert.equal(rhythm.handleFrame([2], 1.21, mask(2)), null);
  assert.equal(rhythm.score, 65);
});

test('a chord accepts only its two required fingers', () => {
  const extra = new Rhythm([{ time: 1, fingers: [0, 1] }], level);
  extra.handleFrame([0, 1, 2, 3], 1, all);
  assert.equal(extra.handleFrame([], 1.07, all), null);
  assert.equal(extra.score, 0);

  const exact = new Rhythm([{ time: 1, fingers: [0, 1] }], level);
  exact.handleFrame([0], .98, mask(0));
  assert.equal(exact.handleFrame([], 1, mask(0)), null);
  exact.handleFrame([1], 1.02, mask(0, 1));
  assert.equal(exact.handleFrame([], 1.08, mask(0, 1)), 'PERFECT');
  assert.equal(exact.score, 100);
});

test('a sustained extra contact breaks a hold and a clean hold still scores', () => {
  const notes = [{ time: 1, fingers: [0], endTime: 1.8 }];
  const extra = new Rhythm(notes, level);
  extra.handleFrame([0], 1, mask(0));
  assert.equal(extra.handleFrame([], 1.06, mask(0)), 'HOLD');
  assert.equal(extra.advance(1.25, all), null);
  assert.equal(extra.advance(1.41, all), 'MISS');
  assert.equal(extra.score, 0);

  const exact = new Rhythm(notes, level);
  exact.handleFrame([0], 1, mask(0));
  assert.equal(exact.handleFrame([], 1.06, mask(0)), 'HOLD');
  assert.equal(exact.advance(1.8, mask(0)), 'PERFECT');
  assert.equal(exact.score, 100);
});

test('a confirmed final tap lets the track finish without the hand, even before the hit line', () => {
  const rhythm = new Rhythm([{ time: 1, fingers: [0] }], level);
  rhythm.handleFrame([0], .91, mask(0));
  assert.equal(rhythm.canFinishWithoutHand(.94), false);
  assert.equal(rhythm.handleFrame([], .97, mask()), 'GOOD');
  assert.equal(rhythm.canFinishWithoutHand(.97), true);
});

test('missing the final cue leaves the outro free to play while its miss is recorded', () => {
  const rhythm = new Rhythm([{ time: 1, fingers: [0] }], level);
  assert.equal(rhythm.canFinishWithoutHand(.99), false);
  assert.equal(rhythm.canFinishWithoutHand(1), true);
  assert.equal(rhythm.advance(1.16, mask()), 'MISS');
});

test('a final hold requires the hand until its end rather than its start', () => {
  const rhythm = new Rhythm([{ time: 1, fingers: [0], endTime: 1.8 }], level);
  rhythm.handleFrame([0], 1, mask(0));
  rhythm.handleFrame([], 1.06, mask(0));
  assert.equal(rhythm.canFinishWithoutHand(1.7), false);
  assert.equal(rhythm.canFinishWithoutHand(1.8), true);
  assert.equal(rhythm.advance(1.8, mask(0)), 'PERFECT');
});
