import charts from './charts.json';

export const levels = [
  { id: 'easy', ms: 195, approach: 2.55, intensity: 1 },
  { id: 'normal', ms: 155, approach: 2.2, intensity: 2, chartVersion: 2 },
  { id: 'hard', ms: 140, approach: 2.05, intensity: 3, chartVersion: 3 },
];

export const filters = [{ id: 'all' }, ...levels];

const catalog = {
  easy: [
    { id: 'soft-signal', title: 'Soft Signal', genre: 'Downtempo Electro', cover: 0 },
    { id: 'pixel-bloom', title: 'Pixel Bloom', genre: 'Chiptune Pop', cover: 1 },
    { id: 'moon-skip', title: 'Moon Skip', genre: 'Lo-fi House', cover: 2 },
    { id: 'prism-drift', title: 'Prism Drift', genre: 'Synthwave', art: 'prism', gain: 1.35, patternIndex: 0 },
  ],
  normal: [
    { id: 'pulse-runner', title: 'Pulse Runner', genre: 'Electro Breakbeat', cover: 3 },
    { id: 'lime-circuit', title: 'Lime Circuit', genre: 'Electro Funk', art: 'circuit', gain: .78 },
    { id: 'holo-drive', title: 'Holo Drive', genre: 'Progressive Electro', cover: 4 },
    { id: 'vector-rush', title: 'Vector Rush', genre: 'Arcade Trance', cover: 5 },
  ],
  hard: [
    { id: 'afterimage', title: 'Afterimage', genre: 'Techno', art: 'afterimage', gain: .6, patternIndex: 2 },
    { id: 'rapid-loop', title: 'Rapid Loop', genre: 'Peak-time Techno', cover: 6 },
    { id: 'hyperlane', title: 'Hyperlane', genre: 'Arcade Techno', cover: 7 },
    { id: 'overclock', title: 'Overclock', genre: 'Hard Dance', cover: 8 },
  ],
};

export const tracks = levels.flatMap(level => catalog[level.id].map((track, index) => ({
  gain: .8,
  ...track,
  ...charts[track.id],
  level,
  patternIndex: track.patternIndex ?? index,
  url: `${import.meta.env.BASE_URL}tracks/${track.id}.mp3`,
})));

const patterns = [
  [0, 1, 2, 3, 2, 1, 0, 3],
  [0, 2, 1, 3, 1, 2, 3, 0],
  [3, 1, 0, 2, 0, 3, 2, 1],
  [1, 0, 3, 2, 1, 3, 0, 2],
];

export function makeChart(track, level) {
  const pattern = patterns[track.patternIndex];
  const notes = [];
  const lastNote = track.duration - .75;
  const easy = level.id === 'easy';
  const hard = level.id === 'hard';

  for (const [index, time] of track.beats.entries()) {
    if (time < 1.4 || time > lastNote) continue;
    const phraseBeat = index % 8;
    const normalBeat = index % 16;
    if (easy && index % 2) continue;
    // Hard phrases leave a break after the first chord and a beat for the hold to continue.
    if (hard && (phraseBeat === 3 || phraseBeat === 5)) continue;
    if (level.id === 'normal' && normalBeat === 9) continue;

    const step = easy ? index / 2 : hard ? notes.length : index;
    const finger = pattern[step % pattern.length];
    const hold = hard ? phraseBeat === 4 : level.id === 'normal' && normalBeat === 8;
    const endTime = hold ? track.beats[index + 2] - (hard ? .18 : .14) : null;
    let fingers = [finger];

    if (hard && (phraseBeat === 2 || phraseBeat === 6)) {
      const phrase = Math.floor(index / 8);
      const pair = (phrase + track.patternIndex + Number(phraseBeat === 6)) % 2 * 2;
      fingers = [pair, pair + 1];
    }

    notes.push({
      time,
      fingers,
      endTime: endTime <= lastNote && endTime > time + .35 ? endTime : null,
    });
  }
  return notes;
}

export function formatDuration(seconds) {
  const value = Math.floor(seconds);
  return `${Math.floor(value / 60)}:${String(value % 60).padStart(2, '0')}`;
}
