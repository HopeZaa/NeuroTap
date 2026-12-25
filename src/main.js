import '@fontsource-variable/noto-sans-thai';
import '@fontsource-variable/space-grotesk';
import './style.css';
import { currentLanguage, formatScore, label, setLanguage, t, translatePage } from './i18n.js';
import { Camera, cameraError } from './camera.js';
import { Player } from './player.js';
import { Rhythm } from './rhythm.js';
import { bestScore, clearBestScores, saveBest } from './scores.js';
import { fingers, hasExtraFingers, matchesFingers, tapConfirmationSeconds } from './gestures.js';
import { tracks, filters, levels, makeChart, formatDuration } from './tracks.js';
import { libraryView, trackCards, trackListLabel, gameView, resultView, fingerKey, tutorialResultView } from './views.js';

const find = selector => document.querySelector(selector);
const app = find('#app');
const art = `${import.meta.env.BASE_URL}art/`;
const handLostMs = 135;
const extraTrackingWaitMs = 100;
const countdownMs = 3000;
app.innerHTML = `
  <header class="site-header"><div class="header-content">
    <button class="brand" data-action="home"><img class="brand-icon" src="${art}logo.png" alt="" width="34" height="34">Neuro<span class="brand-accent">Tap.</span></button>
    <nav data-i18n-label="menu" aria-label="${t('menu')}">
      <button class="nav-current" data-action="back">${label('tracks')}</button>
      <button data-action="help">${label('howTo')}</button>
    </nav>
    <div class="language-switch" role="group" data-i18n-label="language" aria-label="${t('language')}">
      <button type="button" data-language="th" lang="th" aria-label="ภาษาไทย">TH</button>
      <button type="button" data-language="en" lang="en" aria-label="English">EN</button>
    </div>
  </div></header>
  <main id="view"></main>
  <dialog id="help" aria-labelledby="help-heading">
    <div class="dialog-heading"><h2 id="help-heading">${label('helpTitle')}</h2><form method="dialog"><button class="icon-button" data-i18n-label="close" aria-label="${t('close')}">×</button></form></div>
    <ol class="help-steps">
      <li>${label('helpPick')}</li>
      <li>${label('helpHand')}</li>
      <li>${label('helpTap')}</li>
      <li>${label('helpPatterns')}</li>
    </ol>
    <ol class="finger-key help-fingers">${fingerKey()}</ol>
    <button class="button button--accent help-tutorial" data-action="tutorial">${label('openTutorial')}</button>
  </dialog>
  <dialog id="round-intro" class="round-intro" aria-labelledby="round-intro-title">
    <img class="intro-logo" src="${art}logo.png" alt="" width="52" height="52">
    <h2 id="round-intro-title">${label('readyTitle')}</h2>
    <ol class="intro-steps">
      <li>
        <img class="intro-illustration" src="${art}hand-start.png" alt="" width="112" height="96" decoding="async" fetchpriority="low">
        <div><strong>${label('raiseHand')}</strong><p>${label('raiseHandDetail')}</p></div>
      </li>
      <li>
        <img class="intro-illustration" src="${art}hand-pause.png" alt="" width="112" height="96" decoding="async" fetchpriority="low">
        <div><strong>${label('lowerHand')}</strong><p>${label('lowerHandDetail')}</p></div>
      </li>
    </ol>
    <div class="intro-actions">
      <button class="button button--quiet" data-action="cancel-intro">${label('back')}</button>
      <button class="button button--accent" data-action="enable-camera" autofocus>${label('enableCamera')}</button>
    </div>
  </dialog>
  <dialog id="reset-scores-dialog" class="reset-scores-dialog" aria-labelledby="reset-scores-heading" aria-describedby="reset-scores-description">
    <h2 id="reset-scores-heading">${label('resetScoresTitle')}</h2>
    <p id="reset-scores-description">${label('resetScoresDescription')}</p>
    <p id="reset-scores-error" class="reset-scores-error" role="alert" hidden>${label('resetScoresError')}</p>
    <form method="dialog" class="intro-actions">
      <button class="button button--quiet" autofocus>${label('cancel')}</button>
      <button class="button button--danger" type="button" data-action="confirm-score-reset">${label('resetScoresConfirm')}</button>
    </form>
  </dialog>`;

const view = find('#view');
const intro = find('#round-intro');
const resetScoresDialog = find('#reset-scores-dialog');
const resetScoresError = find('#reset-scores-error');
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
  starting: 'cameraStartingTip',
  missing: 'cameraMissingTip',
  edge: 'cameraEdgeTip',
  small: 'cameraSmallTip',
  angle: 'cameraAngleTip',
  ready: 'cameraReadyTip',
};

function renderCameraCopy(state) {
  const status = t(state.cameraStatusKey);
  const tip = t(state.cameraTipKey);
  if (state.cameraStatus.textContent !== status) state.cameraStatus.textContent = status;
  if (state.cameraTip.textContent !== tip) state.cameraTip.textContent = tip;
  const ready = String(state.cameraStatusKey === 'handDetected');
  if (state.cameraStatus.dataset.ready !== ready) state.cameraStatus.dataset.ready = ready;
}

function updateCameraUI(state, status, tip, active = [], contacts = active) {
  if (state.cameraStatusKey !== status || state.cameraTipKey !== tip) {
    state.cameraStatusKey = status;
    state.cameraTipKey = tip;
    renderCameraCopy(state);
  }
  state.fingerLights.forEach((light, i) => {
    const touching = Boolean(active[i]);
    if (touching === Boolean(state.activeFingers[i])) return;
    light.classList.toggle('is-active', touching);
    state.lanes[i].classList.toggle('is-active', touching);
  });
  state.activeFingers = active;
  state.fingerContacts = contacts;
}

function switchLanguage(next) {
  setLanguage(next);
  translatePage(app);
  find('.track-grid')?.setAttribute('aria-label', trackListLabel(filter));
  if (!round) return;
  renderCameraCopy(round);
  renderOverlay(round);
  if (round.practice && round.phase === 'playing') renderPractice(round);
  if (round.judgment.textContent) round.judgment.textContent = t(round.judgment.dataset.grade.toUpperCase());
}

function renderOverlay(state) {
  const overlay = state.overlay;
  const { phase } = state;
  overlay.closest('.game-layout').dataset.active = String(phase === 'playing' || phase === 'counting');
  overlay.hidden = phase === 'playing';
  if (overlay.hidden) return;

  if (phase === 'counting') {
    if (overlay.dataset.phase !== phase) {
      overlay.innerHTML = `<div class="countdown" aria-live="polite">3</div><p>${label('countdownTip')}</p>`;
    }
    overlay.dataset.phase = phase;
    return;
  }

  const paused = phase === 'paused';
  const title = paused ? 'paused' : 'ready';
  let message = paused ? 'pausedTip' : state.cameraTipKey;
  let action = '';
  let actionText = '';
  if (state.cameraFailure && requiresHand(state)) {
    action = 'retry-camera';
    actionText = 'retryCamera';
    message = state.cameraFailure;
  } else if (state.audioFailure) {
    action = 'retry-audio';
    actionText = 'retryAudio';
    message = 'audioFailed';
  } else if (state.audioReady && state.player && !state.player.isRunning) {
    action = 'retry-audio';
    actionText = 'enableAudio';
    message = 'enableAudioTip';
  } else if (state.manualPause) {
    action = 'resume';
    actionText = 'resume';
    message = 'manualPauseTip';
  } else if (state.placement === 'ready' && !state.audioReady) {
    message = 'loadingTrack';
  }
  const key = JSON.stringify([phase, message, action, currentLanguage()]);
  if (overlay.dataset.phase === phase && state.overlayKey === key) return;
  overlay.dataset.phase = phase;
  state.overlayKey = key;
  overlay.innerHTML = `<div class="overlay-symbol" aria-hidden="true">⊡</div><h2>${t(title)}</h2>
    <p></p>${action ? `<button class="button button--accent" data-action="${action}">${t(actionText)}</button>` : ''}`;
  overlay.querySelector('p').textContent = t(message);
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
  updateCameraUI(state, 'cameraOpening', hints.starting);
  renderOverlay(state);

  const onError = error => {
    if (state !== round || state.camera !== session) return;
    session.stop();
    state.placement = 'missing';
    state.cameraFailure = cameraError(error);
    updateCameraUI(state, 'cameraUnavailable', state.cameraFailure);
    if (state.phase === 'counting' || (state.phase === 'playing' && requiresHand(state))) pause(state);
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
  const playfield = find('#lanes');
  const laneElements = [...playfield.querySelectorAll('.lane')];
  const state = {
    track, level: roundLevel, rhythm, practice, phase: 'intro', abort: new AbortController(),
    placement: 'missing', lastValid: -Infinity, audioReady: practice, manualPause: false,
    cameraStatusKey: 'cameraWaiting', cameraTipKey: 'cameraWaitingTip', activeFingers: [], fingerContacts: [],
    lanes: laneElements, fingerLights: [...view.querySelectorAll('#finger-live > span')],
    cameraStatus: find('#camera-status'), cameraTip: find('#camera-tip'), overlay: find('#game-overlay'),
    pauseButton: find('#pause-button'), judgment: find('#judgment'), progress: find('#progress-bar'),
    score: find('#score'), combo: find('#combo'), accuracy: find('#accuracy'), time: find('#time'),
    practiceStep: 0, practiceConfirmAt: null, practiceHint: 'practiceTip', practicePrompt: find('#practice-prompt'), practiceLabel: find('#practice-step'),
    laneHeight: playfield.clientHeight, nextNote: 0, visibleNotes: new Set(),
    noteViews: (rhythm?.notes ?? []).flatMap(note => note.fingers.map((finger, index) => {
      const element = document.createElement('span');
      element.className = 'note';
      if (note.endTime) {
        element.classList.add('note--hold');
        element.style.setProperty('--hold-height', `${(note.endTime - note.time) / roundLevel.approach * 92}%`);
      }
      if (note.fingers.length > 1) {
        element.classList.add('note--chord');
        if (index === 0) element.classList.add('note--linked');
      }
      element.hidden = true;
      laneElements[finger].append(element);
      return { note, element };
    })),
  };
  round = state;
  if (!practice) {
    state.laneResize = new ResizeObserver(([entry]) => { state.laneHeight = entry.contentRect.height; });
    state.laneResize.observe(playfield);
  }
  renderOverlay(state);
  intro.showModal();
  state.frame = requestAnimationFrame(now => animate(state, now));
}

function handFrame(state, data) {
  if (state !== round) return;
  const { placement, taps, active, contacts = active, now, capturedAt = now } = data;
  const placed = placement === 'ready';
  state.placement = placement;
  if (placed) state.lastValid = now;
  if (!placed && state.phase === 'playing' && !requiresHand(state)) {
    updateCameraUI(state, 'finishingTrack', 'finishingTrackTip');
  } else {
    updateCameraUI(state, placed ? 'handDetected' : 'positionHand', hints[placement], active, contacts);
  }
  if (state.phase !== 'playing' || capturedAt < state.playingSince) return;
  if (!placed) {
    state.rhythm?.cancelPendingTap();
    state.practiceConfirmAt = null;
    return;
  }

  if (state.practice) {
    practiceTap(state, taps, contacts, capturedAt);
    return;
  }

  const result = state.rhythm.handleFrame(taps, state.player.timeAt(capturedAt), active, contacts);
  if (result) flashJudgment(state, result, now);
}

function requiresHand(state) {
  return state.phase === 'calibrate' || !state.rhythm?.canFinishWithoutHand(state.player?.time ?? 0);
}

function canStartOrResume(state, now) {
  return (state.phase === 'calibrate' || state.phase === 'paused')
    && state.audioReady
    && (!state.player || state.player.isRunning)
    && !state.manualPause
    && !document.hidden
    && (!requiresHand(state) || (
      !state.cameraFailure && state.placement === 'ready' && now - state.lastValid <= handLostMs
    ));
}

function startPlaying(state) {
  state.rhythm?.resumeHolds();
  state.player?.start();
  state.playingSince = performance.now();
  state.phase = 'playing';
  state.pauseButton.disabled = false;
  if (state.practice) renderPractice(state);
  renderOverlay(state);
}

function countdown(state, now) {
  state.phase = 'counting';
  state.endsAt = now + countdownMs;
  state.pauseButton.disabled = false;
  renderOverlay(state);
}

function pause(state, manual = false) {
  state.player?.stop();
  state.rhythm?.cancelPendingTap();
  state.practiceConfirmAt = null;
  state.phase = 'paused';
  state.manualPause = manual;
  state.pauseButton.disabled = true;
  state.judgment.textContent = '';
  state.practicePrompt.hidden = true;
  renderOverlay(state);
}

function flashJudgment(state, label, now) {
  state.judgment.textContent = t(label);
  state.judgment.dataset.grade = label.toLowerCase();
  state.judgmentUntil = now + 430;
}

function renderPractice(state) {
  const step = state.practiceStep;
  const finger = fingers[step];
  state.lanes.forEach((lane, index) => lane.classList.toggle('practice-target', step === index));
  state.practiceLabel.textContent = t('step', { current: step + 1, total: fingers.length });
  state.progress.style.transform = `scaleX(${step / fingers.length})`;
  state.practicePrompt.hidden = false;
  state.practicePrompt.firstElementChild.textContent = t('practiceTouch', { finger: t(finger.id).toLowerCase() });
  state.practicePrompt.firstElementChild.style.color = finger.color;
  state.practicePrompt.lastElementChild.textContent = t(state.practiceHint);
}

function practiceTap(state, taps, contacts, now) {
  const expected = [state.practiceStep];
  if (state.practiceConfirmAt === null) {
    if (!taps.length) return;
    if (taps.includes(state.practiceStep) && matchesFingers(expected, contacts)) {
      state.practiceConfirmAt = now + tapConfirmationSeconds * 1000;
    } else {
      state.practiceHint = 'wrongFinger';
      state.practicePrompt.lastElementChild.textContent = t(state.practiceHint);
    }
    return;
  }

  if (hasExtraFingers(expected, contacts)) {
    state.practiceConfirmAt = null;
    state.practiceHint = 'wrongFinger';
    state.practicePrompt.lastElementChild.textContent = t(state.practiceHint);
    return;
  }
  if (now < state.practiceConfirmAt) return;

  state.practiceConfirmAt = null;
  state.practiceStep += 1;
  state.practiceHint = 'practiceTip';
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
  if (state.phase === 'intro' || state.phase === 'calibrate') return;
  if (state.drawnTime === time && state.drawnHeight === state.laneHeight) return;
  state.drawnTime = time;
  state.drawnHeight = state.laneHeight;

  const approach = state.level.approach;
  while (state.noteViews[state.nextNote]?.note.time <= time + approach) {
    state.visibleNotes.add(state.noteViews[state.nextNote++]);
  }

  for (const noteView of state.visibleNotes) {
    const { note, element } = noteView;
    const until = note.started ? 0 : note.time - time;
    if (note.result || until < -.21) {
      if (!element.hidden) element.hidden = true;
      state.visibleNotes.delete(noteView);
      continue;
    }

    if (element.hidden) element.hidden = false;
    const offset = -until / approach * state.laneHeight * .92;
    element.style.setProperty('--note-y', `${offset}px`);
    if (note.started) {
      const remaining = Math.max(0, note.endTime - Math.max(time, note.time));
      element.style.setProperty('--hold-height', `${remaining / approach * 92}%`);
      element.classList.add('note--holding');
    }
  }
}

function setText(element, value) {
  if (element.textContent !== value) element.textContent = value;
}

function animate(state, now) {
  if (state !== round) return;
  const active = state.phase === 'playing' || state.phase === 'counting';
  const waitingForFrame = state.placement === 'ready' && Number.isFinite(state.camera?.pendingAt);
  const handGrace = handLostMs + (waitingForFrame ? extraTrackingWaitMs : 0);
  const handLost = now - state.lastValid > handGrace;
  if (active && (state.player?.isRunning === false || (handLost && (state.phase === 'counting' || requiresHand(state))))) {
    pause(state);
  }

  if (canStartOrResume(state, now)) {
    if (requiresHand(state)) countdown(state, now);
    else startPlaying(state);
  } else if (state.phase === 'calibrate' || state.phase === 'paused') {
    renderOverlay(state);
  }

  if (state.phase === 'counting') {
    if (now >= state.endsAt) {
      if (state.placement !== 'ready') {
        pause(state);
      } else {
        startPlaying(state);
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
      state.rhythm.cancelPendingTap();
      state.rhythm.advance(Infinity, state.activeFingers, state.fingerContacts);
      finishRound(state);
      return;
    }
    // A frame captured within the hit window may still be processing.
    const pendingAt = state.camera?.pendingAt;
    const scoringTime = Number.isFinite(pendingAt) ? state.player.timeAt(pendingAt) : time;
    const result = state.rhythm.advance(scoringTime, state.activeFingers, state.fingerContacts);
    if (result) flashJudgment(state, result, now);
  }
  drawNotes(state, time);
  setText(state.score, formatScore(state.rhythm.score));
  setText(state.combo, String(state.rhythm.combo));
  setText(state.accuracy, time > 0 ? `${state.rhythm.accuracy}%` : '—');
  setText(state.time, formatDuration(time));
  if (state.progressTime !== time) {
    state.progressTime = time;
    state.progress.style.transform = `scaleX(${Math.min(1, time / state.track.duration)})`;
  }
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
  state.laneResize?.disconnect();
  state.abort.abort();
  if (intro.open) intro.close();
  state.camera?.stop();
  state.player?.close();
}

app.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.dataset.language) {
    switchLanguage(button.dataset.language);
    return;
  }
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
    case 'open-score-reset': {
      resetScoresError.hidden = true;
      resetScoresDialog.showModal();
      break;
    }
    case 'confirm-score-reset': {
      if (!resetScoresDialog.open) break;
      try {
        clearBestScores();
      } catch {
        resetScoresError.hidden = false;
        break;
      }
      resetScoresDialog.close();
      find('.track-grid').innerHTML = trackCards(filter);
      const status = find('#reset-scores-status');
      status.dataset.i18n = 'scoresCleared';
      status.textContent = t('scoresCleared');
      break;
    }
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
translatePage(app);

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
