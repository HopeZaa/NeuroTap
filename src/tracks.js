import charts from './charts.json';

export const levels = [
  { id: 'easy', name: 'ง่าย', ms: 195, approach: 2.55, intensity: 1 },
  { id: 'normal', name: 'ปกติ', ms: 155, approach: 2.2, intensity: 2 },
  { id: 'hard', name: 'ยาก', ms: 125, approach: 1.85, intensity: 3 },
];

export const filters = [{ id: 'all', name: 'ทั้งหมด' }, ...levels];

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
  for (const [index, time] of track.beats.entries()) {
    if (time < 1.4 || time > lastNote) continue;
    if (level.id === 'easy' && index % 2) continue;
    const step = level.id === 'easy' ? Math.floor(index / 2) : index;
    const finger = pattern[step % pattern.length];
    notes.push({ time, finger });

    const nextBeat = track.beats[index + 1];
    const hasOffbeat = level.id === 'hard' && (track.bpm >= 160 || index % 4 >= 2);
    if (hasOffbeat && nextBeat <= lastNote && nextBeat - time >= .30) {
      const nextFinger = pattern[(step + 1) % pattern.length];
      const offbeatFinger = pattern.find(candidate => candidate !== finger && candidate !== nextFinger);
      notes.push({ time: (time + nextBeat) / 2, finger: offbeatFinger });
    }
  }
  return notes;
}

export function formatDuration(seconds) {
  const value = Math.floor(seconds);
  return `${Math.floor(value / 60)}:${String(value % 60).padStart(2, '0')}`;
}
