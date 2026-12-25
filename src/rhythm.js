import { hasExtraFingers, matchesFingers, tapConfirmationSeconds } from './gestures.js';

const holdReleaseGrace = .15;
const holdEndGrace = .10;

export class Rhythm {
  constructor(notes, level) {
    this.notes = notes.map(note => ({ ...note, result: null }));
    this.lastActionTime = Math.max(0, ...notes.map(note => note.endTime ?? note.time));
    this.window = level.ms / 1000;
    this.pendingTap = null;
    this.score = 0;
    this.combo = 0;
    this.longest = 0;
    this.perfect = 0;
    this.good = 0;
    this.miss = 0;
  }

  get accuracy() {
    const judged = this.perfect + this.good + this.miss;
    return judged ? Math.round((this.perfect + this.good * 0.65) / judged * 100) : 0;
  }

  canFinishWithoutHand(time) {
    // A late tap can still score at the end, but the audio can finish while it is judged.
    return time >= this.lastActionTime || this.perfect + this.good + this.miss === this.notes.length;
  }

  judge(note, result) {
    note.result = result;
    if (result === 'MISS') {
      this.miss += 1;
      this.combo = 0;
    } else {
      const perfect = result === 'PERFECT';
      this.perfect += Number(perfect);
      this.good += Number(!perfect);
      this.combo += 1;
      this.longest = Math.max(this.longest, this.combo);
      this.score += perfect ? 100 : 65;
    }
    return result;
  }

  advance(time, active, contacts = active) {
    let result = null;
    for (const note of this.notes) {
      if (note.time > time) break;
      if (note.result || note === this.pendingTap?.note) continue;

      if (note.started) {
        if (matchesFingers(note.fingers, active) && !hasExtraFingers(note.fingers, contacts)) note.releasedAt = null;
        else note.releasedAt ??= time;
        const releasedEarly = note.releasedAt !== null && note.releasedAt < note.endTime - holdEndGrace;
        if (releasedEarly && (time - note.releasedAt >= holdReleaseGrace || time >= note.endTime)) {
          result = this.judge(note, 'MISS');
        } else if (time >= note.endTime) {
          result = this.judge(note, note.started);
        }
      } else if (note.time < time - this.window) {
        result = this.judge(note, 'MISS');
      }
    }
    return result;
  }

  resumeHolds() {
    for (const note of this.notes) {
      if (note.started && !note.result) note.releasedAt = null;
    }
  }

  cancelPendingTap() {
    this.pendingTap = null;
  }

  settleTap(time, contacts) {
    const pending = this.pendingTap;
    if (!pending) return null;
    const { note, confirmAt, grade } = pending;
    if (hasExtraFingers(note.fingers, contacts)) {
      this.cancelPendingTap();
      return null;
    }
    if (time < confirmAt) return null;
    this.cancelPendingTap();

    if (note.endTime) {
      note.started = grade;
      return 'HOLD';
    }
    return this.judge(note, grade);
  }

  handleFrame(taps, time, active, contacts = active) {
    const result = this.settleTap(time, contacts);
    if (!taps.length || this.pendingTap) return result;

    let closest = null;
    let error = this.window;
    for (const note of this.notes) {
      if (note.time > time + this.window) break;
      if (note.result || note.started || !note.fingers.some(finger => taps.includes(finger))) continue;
      if (!matchesFingers(note.fingers, contacts) || !note.fingers.every(finger => active[finger])) continue;
      const distance = Math.abs(note.time - time);
      if (distance >= error) continue;
      closest = note;
      error = distance;
    }

    if (closest) {
      // Fingertips that close together can be detected on neighboring camera frames.
      this.pendingTap = {
        note: closest,
        confirmAt: time + tapConfirmationSeconds,
        grade: error <= this.window * .46 ? 'PERFECT' : 'GOOD',
      };
    }
    return result;
  }
}
