import '@fontsource-variable/noto-sans-thai';
import '@fontsource-variable/space-grotesk';
import './style.css';
import { Camera, cameraError } from './camera.js';
import { Player } from './player.js';
import { Rhythm } from './rhythm.js';
import { fingers } from './gestures.js';
import { tracks, filters, levels, makeChart, formatDuration } from './tracks.js';
import { libraryView, trackCards, trackListLabel, gameView, resultView, bestScore, saveBest, fingerKey, tutorialResultView } from './views.js';

const find = selector => document.querySelector(selector);
const app = find('#app');
const logo = `${import.meta.env.BASE_URL}art/logo.png`;
const handLostMs = 135;
const countdownMs = 3000;
app.innerHTML = `
  <header class="site-header"><div class="header-content">
    <button class="brand" data-action="home"><img class="brand-icon" src="${logo}" alt="" width="34" height="34">NeuroTap<span class="brand-period">.</span></button>
    <nav aria-label="เมนูหลัก">
      <button class="nav-current" data-action="back">คลังเพลง</button>
      <button data-action="help">วิธีเล่น</button>
    </nav>
    <span class="privacy"><i></i> ประมวลผลบนอุปกรณ์</span>
  </div></header>
  <main id="view"></main>
  <dialog id="help" aria-labelledby="help-heading">
    <div class="dialog-heading"><h2 id="help-heading">วิธีเล่น NeuroTap</h2><form method="dialog"><button class="icon-button" aria-label="ปิด">×</button></form></div>
    <ol class="help-steps">
      <li>เลือกระดับความยากและเพลง จากนั้นอนุญาตให้ใช้กล้อง</li>
      <li>ยกมือข้างเดียวให้เห็นครบในกล้อง เกมจะนับถอยหลังให้อัตโนมัติ</li>
      <li>เมื่อโน้ตถึงเส้นด้านล่าง ให้ขยับปลายนิ้วตามช่องมาเกือบชิดนิ้วโป้ง แล้วแยกนิ้วออกก่อนแตะครั้งต่อไป</li>
    </ol>
    <ol class="finger-key help-fingers">${fingerKey()}</ol>
    <button class="button button--accent help-tutorial" data-action="tutorial">เปิด Tutorial</button>
  </dialog>
  <dialog id="round-intro" class="round-intro" aria-labelledby="round-intro-title">
    <img class="intro-logo" src="${logo}" alt="" width="52" height="52">
    <h2 id="round-intro-title">เตรียมมือก่อนเล่น</h2>
    <ol class="intro-steps">
      <li><span aria-hidden="true">▶</span><div><strong>ยกมือเพื่อเริ่ม</strong><p>เมื่อกล้องเห็นมือชัด เกมจะนับถอยหลัง 3 วินาทีแล้วเริ่มเอง</p></div></li>
      <li><span aria-hidden="true">Ⅱ</span><div><strong>เอามือออกเพื่อพัก</strong><p>เกมจะหยุดเมื่อมือหลุดจากกล้อง เมื่อยกมือกลับมา เกมจะนับถอยหลังแล้วเล่นต่อจากจุดเดิม</p></div></li>
    </ol>
    <div class="intro-actions">
      <button class="button button--quiet" data-action="cancel-intro">กลับ</button>
      <button class="button button--accent" data-action="enable-camera" autofocus>เข้าใจแล้ว เปิดกล้อง</button>
    </div>
  </dialog>`;

const view = find('#view');
const intro = find('#round-intro');
intro.addEventListener('close', () => {
  if (round?.phase === 'intro' && !intro.open) showLibrary();
});
let filter = filters[0];
let round = null;
let screen = '';

function showLibrary() {
  closeRound();
  screen = 'library';
  view.innerHTML = libraryView(filter);
  window.scrollTo(0, 0);
}

const hints = {
  starting: 'กดอนุญาตเมื่อเบราว์เซอร์ขอเปิดกล้อง',
  missing: 'ยกมือข้างเดียวไว้กลางกรอบ ให้กล้องเห็นตั้งแต่ข้อมือถึงปลายนิ้ว',
  edge: 'ขยับมือเข้ากลางกรอบ ให้เห็นข้อมือและปลายนิ้วครบ',
  small: 'ขยับมือเข้าใกล้กล้องอีกนิด ให้ยังเห็นมือทั้งมือ',
  angle: 'หันฝ่ามือเข้าหากล้องตรง ๆ และแยกนิ้วออกเล็กน้อย',
  ready: 'เห็นมือชัดแล้ว ขยับปลายนิ้วมาเกือบชิดนิ้วโป้งตามสีของช่อง',
};

function updateCameraUI(state, status, tip, active = []) {
  if (state.cameraStatus.textContent !== status) {
    state.cameraStatus.textContent = status;
    state.cameraStatus.dataset.ready = String(status === 'เห็นมือแล้ว');
  }
  if (state.cameraTip.textContent !== tip) state.cameraTip.textContent = tip;
  state.fingerLights.forEach((light, i) => light.classList.toggle('is-active', Boolean(active[i])));
  state.lanes.forEach((lane, i) => lane.classList.toggle('is-active', Boolean(active[i])));
}

function renderOverlay(state) {
  const overlay = state.overlay;
  const { phase } = state;
  overlay.closest('.game-layout').dataset.active = String(phase === 'playing' || phase === 'counting');
  overlay.hidden = phase === 'playing';
  if (overlay.hidden) return;

  if (phase === 'counting') {
    if (overlay.dataset.phase !== phase) {
      overlay.innerHTML = '<div class="countdown" aria-live="polite">3</div><p>เตรียมมือให้อยู่ในกรอบ</p>';
    }
    overlay.dataset.phase = phase;
    return;
  }

  const paused = phase === 'paused';
  const title = paused ? 'พักเกม' : 'เตรียมมือให้พร้อม';
  let message = paused ? 'ยกมือกลับเข้ากล้องเพื่อนับถอยหลังและเล่นต่อ' : state.cameraTip.textContent;
  let action = '';
  let actionText = '';
  if (state.cameraFailure) {
    action = 'retry-camera';
    actionText = 'ลองเปิดกล้องอีกครั้ง';
    message = state.cameraFailure;
  } else if (state.audioFailure) {
    action = 'retry-audio';
    actionText = 'ลองโหลดเพลงอีกครั้ง';
    message = 'โหลดเพลงไม่สำเร็จ';
  } else if (state.audioReady && state.player && !state.player.isRunning) {
    action = 'retry-audio';
    actionText = 'เปิดเสียง';
    message = 'แตะเพื่อเปิดเสียงให้เกมเล่นต่อได้';
  } else if (state.manualPause) {
    action = 'resume';
    actionText = 'เล่นต่อ';
    message = 'เมื่อพร้อมแล้ว กดเล่นต่อและยกมือเข้ากล้อง';
  } else if (state.placement === 'ready' && !state.audioReady) {
    message = 'กำลังโหลดเพลง';
  }
  const key = JSON.stringify([phase, message, action]);
  if (overlay.dataset.phase === phase && state.overlayKey === key) return;
  overlay.dataset.phase = phase;
  state.overlayKey = key;
  overlay.innerHTML = `<div class="overlay-symbol" aria-hidden="true">⊡</div><h2>${title}</h2>
    <p></p>${action ? `<button class="button button--accent" data-action="${action}">${actionText}</button>` : ''}`;
  overlay.querySelector('p').textContent = message;
}

async function loadAudio(state) {
  if (state.audioLoading) return;
  state.audioLoading = true;
  state.audioFailure = false;
  state.audioReady = false;
  renderOverlay(state);
  try {
    state.player ??= new Player(state.track.gain);
    const unlock = state.player.unlock();
    const load = state.player.buffer ? Promise.resolve() : state.player.load(state.track.url, state.abort.signal);
    await Promise.all([unlock, load]);
    if (state !== round) return;
    state.audioReady = true;
  } catch {
    if (state !== round) return;
    state.audioFailure = true;
  } finally {
    state.audioLoading = false;
  }
  renderOverlay(state);
}

function enableCamera(state) {
  if (state.phase !== 'intro') return;
  state.phase = 'calibrate';
  intro.close();
  if (!state.practice) void loadAudio(state);
  void openCamera(state);
}

async function openCamera(state) {
  state.camera?.stop();
  state.cameraFailure = '';
  state.placement = 'missing';
  state.lastValid = -Infinity;
  updateCameraUI(state, 'กำลังเปิด', hints.starting);
  renderOverlay(state);

  const onError = error => {
    if (state !== round || state.camera !== session) return;
    session.stop();
    state.placement = 'missing';
    state.cameraFailure = cameraError(error);
    if (state.phase === 'playing' || state.phase === 'counting') pause(state);
    updateCameraUI(state, 'กล้องไม่พร้อม', state.cameraFailure);
    renderOverlay(state);
  };
  const session = new Camera(find('#camera-video'), find('#camera-skeleton'), data => handFrame(state, data), onError);
  state.camera = session;
  try {
    await session.start();
  } catch (error) {
    onError(error);
  }
}

function openTrack(track) {
  closeRound();
  screen = 'game';
  window.scrollTo(0, 0);
  const roundLevel = track?.level ?? levels[0];
  view.innerHTML = gameView(track, roundLevel);
  const practice = track === null;
  const rhythm = practice ? null : new Rhythm(makeChart(track, roundLevel), roundLevel);
  const laneElements = [...view.querySelectorAll('.lane')];
  const state = {
    track, level: roundLevel, rhythm, practice, phase: 'intro', abort: new AbortController(),
    placement: 'missing', lastValid: -Infinity, audioReady: practice, manualPause: false,
    lanes: laneElements, fingerLights: [...view.querySelectorAll('#finger-live span')],
    cameraStatus: find('#camera-status'), cameraTip: find('#camera-tip'), overlay: find('#game-overlay'),
    pauseButton: find('#pause-button'), judgment: find('#judgment'), progress: find('#progress-bar'),
    score: find('#score'), combo: find('#combo'), accuracy: find('#accuracy'), time: find('#time'),
    practiceStep: 0, practicePrompt: find('#practice-prompt'), practiceLabel: find('#practice-step'),
    noteViews: (rhythm?.notes ?? []).map(note => {
      const element = document.createElement('span');
      element.className = 'note';
      element.hidden = true;
      laneElements[note.finger].append(element);
      return { note, element };
    }),
  };
  round = state;
  renderOverlay(state);
  intro.showModal();
  state.frame = requestAnimationFrame(now => animate(state, now));
}

function handFrame(state, data) {
  if (state !== round) return;
  const { placement, taps, active, now } = data;
  const placed = placement === 'ready';
  state.placement = placement;
  if (placed) state.lastValid = now;
  updateCameraUI(state, placed ? 'เห็นมือแล้ว' : 'จัดตำแหน่งมือ', hints[placement], active);
  if (state.phase !== 'playing' || !placed || !taps.length) return;

  if (state.practice) {
    practiceTap(state, taps, now);
    return;
  }
  const time = state.player.time;
  for (const finger of taps) {
    const result = state.rhythm.tap(finger, time);
    if (result) flashJudgment(state, result, now);
  }
}

function canCountDown(state, now) {
  return (state.phase === 'calibrate' || state.phase === 'paused')
    && state.placement === 'ready'
    && now - state.lastValid <= handLostMs
    && state.audioReady
    && (!state.player || state.player.isRunning)
    && !state.cameraFailure
    && !state.manualPause
    && !document.hidden;
}

function countdown(state, now) {
  state.phase = 'counting';
  state.endsAt = now + countdownMs;
  state.pauseButton.disabled = false;
  renderOverlay(state);
}

function pause(state, manual = false) {
  state.player?.stop();
  state.phase = 'paused';
  state.manualPause = manual;
  state.pauseButton.disabled = true;
  state.judgment.textContent = '';
  state.practicePrompt.hidden = true;
  renderOverlay(state);
}

function flashJudgment(state, label, now) {
  state.judgment.textContent = label;
  state.judgment.dataset.grade = label.toLowerCase();
  state.judgmentUntil = now + 430;
}

function renderPractice(state) {
  const step = state.practiceStep;
  const finger = fingers[step];
  state.lanes.forEach((lane, index) => lane.classList.toggle('practice-target', step === index));
  state.practiceLabel.textContent = `ขั้นที่ ${step + 1} / ${fingers.length}`;
  state.progress.style.width = `${step / fingers.length * 100}%`;
  state.practicePrompt.hidden = false;
  state.practicePrompt.firstElementChild.textContent = `แตะ${finger.name}กับนิ้วโป้ง`;
  state.practicePrompt.firstElementChild.style.color = finger.color;
  state.practicePrompt.lastElementChild.textContent = 'ขยับปลายนิ้วมาเกือบชิดกัน แล้วแยกนิ้วออก';
}

function practiceTap(state, taps, now) {
  if (!taps.includes(state.practiceStep)) {
    state.practicePrompt.lastElementChild.textContent = 'ลองแตะนิ้วตามสีที่สว่างอยู่';
    return;
  }
  state.practiceStep += 1;
  if (state.practiceStep === fingers.length) {
    closeRound();
    screen = 'result';
    view.innerHTML = tutorialResultView();
    window.scrollTo(0, 0);
    return;
  }
  renderPractice(state);
  flashJudgment(state, 'PERFECT', now);
}

function drawNotes(state, time) {
  for (const { note, element } of state.noteViews) {
    const until = note.time - time;
    const visible = !note.result && until <= state.level.approach && until >= -.21;
    if (!visible || state.phase === 'intro' || state.phase === 'calibrate') {
      element.hidden = true;
      continue;
    }
    element.hidden = false;
    element.style.top = `${86 - until / state.level.approach * 92}%`;
  }
}

function animate(state, now) {
  if (state !== round) return;
  const active = state.phase === 'playing' || state.phase === 'counting';
  if (active && (now - state.lastValid > handLostMs || state.player?.isRunning === false)) pause(state);

  if (canCountDown(state, now)) countdown(state, now);
  else if (state.phase === 'calibrate' || state.phase === 'paused') renderOverlay(state);

  if (state.phase === 'counting') {
    if (now >= state.endsAt) {
      if (state.placement !== 'ready') {
        pause(state);
      } else {
        state.player?.start();
        state.phase = 'playing';
        if (state.practice) renderPractice(state);
        renderOverlay(state);
      }
    } else {
      const seconds = String(Math.ceil((state.endsAt - now) / 1000));
      const counter = state.overlay.firstElementChild;
      if (counter.textContent !== seconds) counter.textContent = seconds;
    }
  }

  if (state.judgmentUntil < now && state.judgment.textContent) state.judgment.textContent = '';
  if (state.practice) {
    state.frame = requestAnimationFrame(next => animate(state, next));
    return;
  }

  const time = state.player?.time ?? 0;
  if (state.phase === 'playing') {
    if (time >= state.player.buffer.duration) {
      state.rhythm.advance(Infinity);
      finishRound(state);
      return;
    } else if (state.rhythm.advance(time)) {
      flashJudgment(state, 'MISS', now);
    }
  }
  drawNotes(state, time);
  state.score.textContent = state.rhythm.score.toLocaleString('th-TH');
  state.combo.textContent = state.rhythm.combo;
  state.accuracy.textContent = time > 0 ? `${state.rhythm.accuracy}%` : '—';
  state.time.textContent = formatDuration(time);
  state.progress.style.width = `${Math.min(100, time / state.track.duration * 100)}%`;
  state.frame = requestAnimationFrame(next => animate(state, next));
}

function finishRound(state) {
  const { track, level: currentLevel, rhythm } = state;
  const record = rhythm.score > bestScore(track, currentLevel);
  if (record) saveBest(track, currentLevel, rhythm.score);
  closeRound();
  screen = 'result';
  view.innerHTML = resultView(track, currentLevel, rhythm, record);
  window.scrollTo(0, 0);
}

function closeRound() {
  if (!round) return;
  const state = round;
  round = null;
  cancelAnimationFrame(state.frame);
  state.abort.abort();
  if (intro.open) intro.close();
  state.camera?.stop();
  state.player?.close();
}

app.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.dataset.level) {
    filter = filters.find(item => item.id === button.dataset.level);
    view.querySelectorAll('[data-level]').forEach(item =>
      item.setAttribute('aria-pressed', String(item === button)));
    const grid = find('.track-grid');
    grid.setAttribute('aria-label', trackListLabel(filter));
    grid.innerHTML = trackCards(filter);
    return;
  }
  if (button.dataset.track) {
    openTrack(tracks.find(track => track.id === button.dataset.track));
    return;
  }
  switch (button.dataset.action) {
    case 'home': showLibrary(); break;
    case 'back': {
      if (screen === 'library') find('#songs').scrollIntoView();
      else showLibrary();
      break;
    }
    case 'help':
      if (round && ['playing', 'counting'].includes(round.phase)) pause(round, true);
      find('#help').showModal();
      break;
    case 'tutorial':
      find('#help').close();
      openTrack(null);
      break;
    case 'enable-camera': if (round) enableCamera(round); break;
    case 'cancel-intro': showLibrary(); break;
    case 'resume': if (round) round.manualPause = false; break;
    case 'pause': if (round) pause(round, true); break;
    case 'retry-camera': if (round) void openCamera(round); break;
    case 'retry-audio': if (round) void loadAudio(round); break;
  }
});

document.addEventListener('visibilitychange', () => {
  if (!document.hidden || !round) return;
  round.placement = 'missing';
  round.lastValid = -Infinity;
  if (['playing', 'counting'].includes(round.phase)) pause(round);
});
window.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !find('#help').open && round && ['playing', 'counting'].includes(round.phase)) {
    pause(round, true);
  }
});
window.addEventListener('pagehide', event => {
  if (event.persisted) showLibrary();
  else closeRound();
});

showLibrary();

const splash = find('#splash');
const animation = !matchMedia('(prefers-reduced-motion: reduce)').matches;
if (splash && animation) {
  const logoReady = splash.querySelector('img').decode().catch(() => {});
  await Promise.race([logoReady, new Promise(resolve => setTimeout(resolve, 1200))]);
  await new Promise(resolve => setTimeout(resolve, 560));
  splash.classList.add('splash-leaving');
  await new Promise(resolve => setTimeout(resolve, 190));
}
splash?.remove();
app.inert = false;
