import { t, label, formatScore } from './i18n.js';
import { fingers } from './gestures.js';
import { bestScore } from './scores.js';
import { tracks, filters, formatDuration } from './tracks.js';

export const fingerKey = () => fingers.map(({ id, color }, i) =>
  `<li style="--finger:${color}"><span>${i + 1}</span><b>${label(id)}</b></li>`).join('');

const artUrl = name => `${import.meta.env.BASE_URL}art/${name}.jpg`;
const artwork = (track, className = 'cover') => track.art
  ? `<div class="${className}"><img src="${artUrl(track.art)}" alt="" decoding="async"></div>`
  : `<div class="${className} art-atlas" aria-hidden="true" style="--cover-x:${track.cover % 3 * 50}%; --cover-y:${Math.floor(track.cover / 3) * 50}%"></div>`;

export function trackListLabel(filter) {
  return filter.id === 'all' ? t('allTracks') : t('filteredTracks', { level: t(filter.id) });
}

export function libraryView(filter) {
  return `
    <section class="hero" aria-labelledby="hero-heading">
      <div class="hero-copy">
        <span class="overline"><i></i> ${label('tagline')}</span>
        <h1 id="hero-heading">${label('heroStart')}<span class="hero-accent" data-i18n="heroAccent">${t('heroAccent')}</span></h1>
        <p>${label('heroDetail')}</p>
        <div class="hero-actions">
          <a class="button button--accent" href="#songs">${label('chooseTrack')} <span aria-hidden="true">↓</span></a>
          <button class="button button--quiet" data-action="tutorial">${label('tutorial')}</button>
        </div>
      </div>
      <div class="hero-art"><img src="${artUrl('hero')}" alt="" fetchpriority="high"></div>
    </section>

    <section id="songs" class="library" aria-labelledby="library-heading">
      <div class="section-heading">
        <div>
          <h2 id="library-heading">${label('tracks')}</h2>
          <p>${label('librarySummary')}</p>
        </div>
        <div class="library-controls">
          <div class="segments" role="group" data-i18n-label="difficulty" aria-label="${t('difficulty')}">
            ${filters.map(item => `<button data-level="${item.id}" aria-pressed="${item === filter}">
              ${item.intensity ? `<span class="bars" aria-hidden="true" data-intensity="${item.intensity}"><i></i><i></i><i></i></span>` : ''}
              ${label(item.id)}</button>`).join('')}
          </div>
          <button class="reset-scores-trigger" type="button" data-action="open-score-reset" aria-haspopup="dialog">
            <span aria-hidden="true">↻</span> ${label('resetScores')}
          </button>
        </div>
      </div>
      <p id="reset-scores-status" class="reset-scores-status" role="status"></p>
      <div class="track-grid" aria-label="${trackListLabel(filter)}">${trackCards(filter)}</div>
    </section>
    <div class="library-foot">
      <p><span class="marker" aria-hidden="true">⊡</span> ${label('privacy')}</p>
      <div class="library-links">
        <span class="maker-credit">Made by <strong>HopeZaa</strong></span>
        <a href="https://github.com/HopeZaa/NeuroTap">${label('sourceCode')} · GPL-3.0</a>
      </div>
    </div>`;
}

export function trackCards(filter) {
  const all = filter.id === 'all';
  return tracks.filter(track => all || track.level === filter).map(track => {
    const best = bestScore(track, track.level);
    return `<button class="track" data-track="${track.id}">
      ${artwork(track)}
      ${all ? `<span class="track-level" data-level-tag="${track.level.id}">${label(track.level.id)}</span>` : ''}
      <span class="track-row">
        <span>
          <strong>${track.title}</strong>
          <span class="track-meta">
            ${track.genre}
            <span class="track-stat"><span aria-hidden="true">♪</span> ${track.bpm} BPM</span>
            <span class="track-stat"><span aria-hidden="true">◷</span> ${formatDuration(track.duration)}</span>
          </span>
        </span>
        <span class="play-icon" aria-hidden="true">▶</span>
      </span>
      ${best ? `<span class="best">${label('highScore')} ${formatScore(best)}</span>` : ''}
    </button>`;
  }).join('');
}

export function gameView(track, level) {
  const practice = track === null;
  return `
    <div class="game-heading">
      <button class="button button--quiet" data-action="back"><span aria-hidden="true">←</span> ${label('tracks')}</button>
      <div class="now-playing"><h1>${practice ? label('tutorial') : track.title}</h1>
        <p>${practice ? label('practiceSubtitle') : `${track.genre} · ${label(level.id)} · ${track.bpm} BPM`}</p>
      </div>
      <button id="pause-button" class="button button--quiet" data-action="pause" disabled><span aria-hidden="true">Ⅱ</span> ${label('pause')}</button>
    </div>
    <div class="game-layout">
      <section class="game-panel" data-i18n-label="playfield" aria-label="${t('playfield')}">
        <div class="hud" ${practice ? 'hidden' : ''}>
          <div><span>${label('score')}</span><strong id="score">0</strong></div>
          <div><span>${label('combo')}</span><strong id="combo">0</strong></div>
          <div><span>${label('accuracy')}</span><strong id="accuracy">—</strong></div>
          <div class="hud-time"><span>${label('time')}</span><strong id="time">0:00</strong></div>
        </div>
        <div class="practice-progress" ${practice ? '' : 'hidden'}><strong id="practice-step">${t('step', { current: 1, total: fingers.length })}</strong><span>${label('practicePace')}</span></div>
        <div class="progress"><div id="progress-bar"></div></div>
        <div class="lanes" id="lanes">
          ${practice ? '' : artwork(track, 'game-art')}
          ${fingers.map(({ color }, i) => `<div class="lane" style="--finger:${color}"><span class="lane-index">0${i + 1}</span></div>`).join('')}
          <div class="hitline"></div>
          <div id="judgment" class="judgment" aria-hidden="true"></div>
          <div id="practice-prompt" class="practice-prompt" aria-live="polite" hidden><strong></strong><p></p></div>
          <div id="game-overlay" class="game-overlay"></div>
        </div>
        <ol class="finger-key">${fingerKey()}</ol>
        ${!practice && level.id !== 'easy' ? `<div class="pattern-legend">
          ${level.id === 'hard' ? label('chordLegend') : ''}
          ${label('holdLegend')}
        </div>` : ''}
      </section>
      <aside class="camera-panel" aria-labelledby="camera-title">
        <div class="camera-heading"><h2 id="camera-title">${label('cameraTitle')}</h2><span id="camera-status" class="camera-status" role="status">${t('cameraWaiting')}</span></div>
        <div class="camera-frame">
          <div class="preview">
            <video id="camera-video" muted playsinline></video>
            <canvas id="camera-skeleton"></canvas>
            <div class="frame-guide" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
          </div>
        </div>
        <p id="camera-tip" class="camera-tip" aria-live="polite">${t('cameraWaitingTip')}</p>
        <div id="finger-live" class="finger-live">${fingers.map(({ id, color }) =>
          `<span style="--finger:${color}"><i></i>${label(id)}</span>`).join('')}</div>
        <div class="camera-guide">
          <h3>${label('cameraGuide')}</h3>
          <ol>
            <li>${label('cameraGuideLight')}</li>
            <li>${label('cameraGuidePalm')}</li>
            <li>${label('cameraGuideTips')}</li>
          </ol>
        </div>
      </aside>
    </div>`;
}

export function resultView(track, level, rhythm, record) {
  return `<section class="results">
    ${artwork(track)}
    <p class="result-track">${track.title} · ${label(level.id)}</p>
    <h1>${label('resultTitle')}</h1>
    <strong class="result-score">${formatScore(rhythm.score)}</strong>
    <p class="result-best">${record ? label('newRecord') : `${label('highScore')} ${formatScore(bestScore(track, level))}`}</p>
    <dl class="result-stats">
      <div><dt>${label('accuracy')}</dt><dd>${rhythm.accuracy}%</dd></div>
      <div><dt>${label('bestCombo')}</dt><dd>${rhythm.longest}</dd></div>
      <div><dt>${label('PERFECT')}</dt><dd>${rhythm.perfect}</dd></div>
      <div><dt>${label('GOOD')}</dt><dd>${rhythm.good}</dd></div>
      <div><dt>${label('MISS')}</dt><dd>${rhythm.miss}</dd></div>
    </dl>
    <div class="result-actions">
      <button class="button button--quiet" data-action="back">${label('backToTracks')}</button>
      <button class="button button--accent" data-track="${track.id}">${label('playAgain')} <span aria-hidden="true">↻</span></button>
    </div>
  </section>`;
}

export function tutorialResultView() {
  return `<section class="results practice-result">
    <div class="overlay-symbol" aria-hidden="true">✓</div>
    <h1>${label('practiceComplete')}</h1>
    <p class="result-track">${label('practiceCompleteTip')}</p>
    <div class="result-actions">
      <button class="button button--quiet" data-action="tutorial">${label('practiceAgain')}</button>
      <button class="button button--accent" data-action="back">${label('backToTracks')} <span aria-hidden="true">→</span></button>
    </div>
  </section>`;
}
