const scorePrefix = 'neurotap:best:';

const bestKey = (track, level) =>
  `${scorePrefix}${track.id}:${level.id}${level.chartVersion ? `:v${level.chartVersion}` : ''}`;

export function bestScore(track, level) {
  try {
    return Number(localStorage.getItem(bestKey(track, level))) || 0;
  } catch {
    return 0;
  }
}

export function saveBest(track, level, score) {
  try {
    localStorage.setItem(bestKey(track, level), String(score));
  } catch {
    // The current round still works when storage is disabled.
  }
}

export function clearBestScores() {
  const storage = localStorage;
  const scoreKeys = [];
  for (let index = 0; index < storage.length; index++) {
    const key = storage.key(index);
    if (key?.startsWith(scorePrefix)) scoreKeys.push(key);
  }
  // Browsers can reorder storage keys after a removal.
  for (const key of scoreKeys) storage.removeItem(key);
}
