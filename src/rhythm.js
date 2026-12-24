export class Rhythm {
  constructor(notes, level) {
    this.notes = notes.map(note => ({ ...note, result: null }));
    this.window = level.ms / 1000;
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

  advance(time) {
    let missed = false;
    for (const note of this.notes) {
      if (note.time >= time - this.window) break;
      if (note.result) continue;
      note.result = 'MISS';
      this.miss += 1;
      this.combo = 0;
      missed = true;
    }
    return missed;
  }

  tap(finger, time) {
    const closest = this.notes.reduce((candidate, note) => {
      if (note.finger !== finger || note.result) return candidate;
      const error = Math.abs(note.time - time);
      return error < candidate.error ? { note, error } : candidate;
    }, { note: null, error: this.window });
    if (!closest.note) return null;

    const perfect = closest.error <= this.window * 0.46;
    closest.note.result = perfect ? 'PERFECT' : 'GOOD';
    this.perfect += Number(perfect);
    this.good += Number(!perfect);
    this.combo += 1;
    this.longest = Math.max(this.longest, this.combo);
    this.score += perfect ? 100 : 65;
    return closest.note.result;
  }
}
