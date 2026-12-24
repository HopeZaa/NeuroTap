import { fingers } from './gestures.js';
import { tracks, filters, formatDuration } from './tracks.js';

export const fingerKey = () => fingers.map(({ name, color }, i) =>
  `<li style="--finger:${color}"><span>${i + 1}</span><b>${name}</b></li>`).join('');

const artUrl = name => `${import.meta.env.BASE_URL}art/${name}.jpg`;
const artwork = (track, className = 'cover') => track.art
  ? `<div class="${className}"><img src="${artUrl(track.art)}" alt="" decoding="async"></div>`
  : `<div class="${className} art-atlas" aria-hidden="true" style="--cover-x:${track.cover % 3 * 50}%; --cover-y:${Math.floor(track.cover / 3) * 50}%"></div>`;

export const bestKey = (track, level) => `neurotap:best:${track.id}:${level.id}`;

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

export function trackListLabel(filter) {
  return filter.id === 'all' ? 'เพลงทั้งหมด' : `เพลงระดับ${filter.name}`;
}

export function libraryView(filter) {
  return `
    <section class="hero" aria-labelledby="hero-heading">
      <div class="hero-copy">
        <span class="overline"><i></i> HAND TRACKING RHYTHM GAME</span>
        <h1 id="hero-heading">แตะให้ตรง<span>จังหวะ</span></h1>
        <p>เลือกเพลง ยกมือขึ้น แล้วแตะปลายนิ้วกับนิ้วโป้งตามจังหวะที่เห็นบนหน้าจอ</p>
        <div class="hero-actions">
          <a class="button button--accent" href="#songs">เลือกเพลง <span aria-hidden="true">↓</span></a>
          <button class="button button--quiet" data-action="tutorial">Tutorial</button>
        </div>
      </div>
      <div class="hero-art"><img src="${artUrl('hero')}" alt="" fetchpriority="high"></div>
    </section>

    <section id="songs" class="library" aria-labelledby="library-heading">
      <div class="section-heading">
        <div>
          <h2 id="library-heading">คลังเพลง</h2>
          <p>12 เพลง · 4 เพลงต่อระดับ</p>
        </div>
        <div class="segments" role="group" aria-label="ระดับความยาก">
          ${filters.map(item => `<button data-level="${item.id}" aria-pressed="${item === filter}">
            ${item.intensity ? `<span class="bars" aria-hidden="true" data-intensity="${item.intensity}"><i></i><i></i><i></i></span>` : ''}
            ${item.name}</button>`).join('')}
        </div>
      </div>
      <div class="track-grid" aria-label="${trackListLabel(filter)}">${trackCards(filter)}</div>
    </section>
    <div class="library-foot">
      <p><span class="marker" aria-hidden="true">⊡</span> ตรวจจับมือบนอุปกรณ์ของคุณ ภาพจากกล้องจะไม่ถูกส่งออกไป</p>
      <span class="maker-credit">Made by <strong>HopeZaa</strong></span>
    </div>`;
}

export function trackCards(filter) {
  const all = filter.id === 'all';
  return tracks.filter(track => all || track.level === filter).map(track => {
    const best = bestScore(track, track.level);
    return `<button class="track" data-track="${track.id}">
      ${artwork(track)}
      ${all ? `<span class="track-level" data-level-tag="${track.level.id}">${track.level.name}</span>` : ''}
      <span class="track-row">
        <span>
          <strong>${track.title}</strong>
          <span class="track-meta">${track.genre} <i></i> ${track.bpm} BPM <i></i> ${formatDuration(track.duration)}</span>
        </span>
        <span class="play-icon" aria-hidden="true">▶</span>
      </span>
      ${best ? `<span class="best">คะแนนสูงสุด ${best.toLocaleString('th-TH')}</span>` : ''}
    </button>`;
  }).join('');
}

export function gameView(track, level) {
  const practice = track === null;
  return `
    <div class="game-heading">
      <button class="button button--quiet" data-action="back"><span aria-hidden="true">←</span> คลังเพลง</button>
      <div class="now-playing"><h1>${practice ? 'Tutorial' : track.title}</h1>
        <p>${practice ? 'ฝึกแตะทีละนิ้ว' : `${track.genre} · ${level.name} · ${track.bpm} BPM`}</p>
      </div>
      <button id="pause-button" class="button button--quiet" data-action="pause" disabled><span aria-hidden="true">Ⅱ</span> พักเกม</button>
    </div>
    <div class="game-layout">
      <section class="game-panel" aria-label="สนามจังหวะ">
        <div class="hud" ${practice ? 'hidden' : ''}>
          <div><span>คะแนน</span><strong id="score">0</strong></div>
          <div><span>คอมโบ</span><strong id="combo">0</strong></div>
          <div><span>ความแม่นยำ</span><strong id="accuracy">—</strong></div>
          <div class="hud-time"><span>เวลา</span><strong id="time">0:00</strong></div>
        </div>
        <div class="practice-progress" ${practice ? '' : 'hidden'}><strong id="practice-step">ขั้นที่ 1 / 4</strong><span>ฝึกได้ตามจังหวะของคุณ</span></div>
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
      </section>
      <aside class="camera-panel" aria-labelledby="camera-title">
        <div class="camera-heading"><h2 id="camera-title">กล้องและตำแหน่งมือ</h2><span id="camera-status" class="camera-status" role="status">รอเปิดกล้อง</span></div>
        <div class="preview">
          <video id="camera-video" muted playsinline></video>
          <canvas id="camera-skeleton"></canvas>
          <div class="frame-guide" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
        </div>
        <p id="camera-tip" class="camera-tip" aria-live="polite">เปิดกล้องเพื่อเริ่มตรวจจับมือ</p>
        <div id="finger-live" class="finger-live">${fingers.map(({ name, color }) =>
          `<span style="--finger:${color}"><i></i>${name}</span>`).join('')}</div>
        <div class="camera-guide">
          <h3>จัดมือก่อนเริ่ม</h3>
          <ol>
            <li>วางกล้องให้นิ่งและให้แสงส่องมาที่มือ</li>
            <li>ยกมือข้างเดียว หันฝ่ามือเข้ากล้อง ให้เห็นตั้งแต่ข้อมือถึงปลายนิ้ว</li>
            <li>ให้กล้องเห็นปลายนิ้วชัด ๆ ตอนขยับนิ้วเข้าหานิ้วโป้ง</li>
          </ol>
        </div>
      </aside>
    </div>`;
}

export function resultView(track, level, rhythm, record) {
  return `<section class="results">
    ${artwork(track)}
    <p class="result-track">${track.title} · ระดับ${level.name}</p>
    <h1>จบเพลงแล้ว</h1>
    <strong class="result-score">${rhythm.score.toLocaleString('th-TH')}</strong>
    <p class="result-best">${record ? 'สถิติใหม่ของคุณ' : `คะแนนสูงสุด ${bestScore(track, level).toLocaleString('th-TH')}`}</p>
    <dl class="result-stats">
      <div><dt>ความแม่นยำ</dt><dd>${rhythm.accuracy}%</dd></div>
      <div><dt>คอมโบสูงสุด</dt><dd>${rhythm.longest}</dd></div>
      <div><dt>Perfect</dt><dd>${rhythm.perfect}</dd></div>
      <div><dt>Good</dt><dd>${rhythm.good}</dd></div>
      <div><dt>Miss</dt><dd>${rhythm.miss}</dd></div>
    </dl>
    <div class="result-actions">
      <button class="button button--quiet" data-action="back">กลับคลังเพลง</button>
      <button class="button button--accent" data-track="${track.id}">เล่นอีกครั้ง <span aria-hidden="true">↻</span></button>
    </div>
  </section>`;
}

export function tutorialResultView() {
  return `<section class="results practice-result">
    <div class="overlay-symbol" aria-hidden="true">✓</div>
    <h1>ฝึกครบทั้ง 4 นิ้วแล้ว</h1>
    <p class="result-track">เลือกเพลงเพื่อเล่นกับโน้ตที่เลื่อนตามจังหวะ</p>
    <div class="result-actions">
      <button class="button button--quiet" data-action="tutorial">ฝึกอีกครั้ง</button>
      <button class="button button--accent" data-action="back">ไปคลังเพลง <span aria-hidden="true">→</span></button>
    </div>
  </section>`;
}
