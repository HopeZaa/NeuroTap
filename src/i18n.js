const messages = {
  description: ['เกมจังหวะที่เล่นด้วยการแตะนิ้วและกล้อง', 'A camera-powered rhythm game you play with your fingertips'],
  loading: ['กำลังโหลด NeuroTap', 'Loading NeuroTap'],
  menu: ['เมนูหลัก', 'Main menu'],
  language: ['ภาษา', 'Language'],
  tracks: ['คลังเพลง', 'Tracks'],
  howTo: ['วิธีเล่น', 'How to play'],
  helpTitle: ['วิธีเล่น NeuroTap', 'How to play NeuroTap'],
  close: ['ปิด', 'Close'],
  helpPick: ['เลือกระดับความยากและเพลง จากนั้นอนุญาตให้ใช้กล้อง', 'Choose a difficulty and track, then allow camera access.'],
  helpHand: ['ยกมือข้างเดียวให้เห็นครบในกล้อง เกมจะนับถอยหลังให้อัตโนมัติ', 'Hold one hand fully in view. The game will count down automatically.'],
  helpTap: ['เมื่อโน้ตถึงเส้น ให้ขยับเฉพาะปลายนิ้วตามช่องมาเกือบชิดนิ้วโป้ง แล้วแยกนิ้วออกก่อนแตะครั้งต่อไป', 'As a note reaches the line, bring only the matching fingertip close to your thumb. Separate them before the next tap.'],
  tutorial: ['โหมดฝึก', 'Tutorial'],
  openTutorial: ['เปิดโหมดฝึก', 'Open tutorial'],
  readyTitle: ['เตรียมมือก่อนเล่น', 'Get your hand ready'],
  ready: ['เตรียมมือให้พร้อม', 'Get ready'],
  raiseHand: ['ยกมือเพื่อเริ่ม', 'Raise your hand to start'],
  raiseHandDetail: ['หันฝ่ามือเข้ากล้อง ให้เห็นข้อมือและปลายนิ้วครบ เกมจะนับถอยหลัง 3 วินาทีแล้วเริ่มเอง', 'Show your palm, wrist, and fingertips in the frame. The game starts after a 3-second countdown.'],
  lowerHand: ['เอามือออกเพื่อพัก', 'Move your hand away to pause'],
  lowerHandDetail: ['เกมจะหยุดเมื่อมือหลุดจากกล้อง ยกมือกลับมาเพื่อนับถอยหลังแล้วเล่นต่อจากจุดเดิม', 'The game pauses when your hand leaves the frame. Bring it back to count down and resume.'],
  back: ['กลับ', 'Back'],
  enableCamera: ['เข้าใจแล้ว เปิดกล้อง', 'Got it, enable camera'],
  tagline: ['เกมจังหวะควบคุมด้วยมือ', 'HAND TRACKING RHYTHM GAME'],
  heroStart: ['แตะให้ตรง', 'Tap to the '],
  heroAccent: ['จังหวะ', 'beat'],
  heroDetail: ['เลือกเพลง ยกมือขึ้น แล้วแตะปลายนิ้วกับนิ้วโป้งตามจังหวะที่เห็นบนหน้าจอ', 'Pick a track, raise your hand, and tap your fingertips to your thumb in time with the notes.'],
  chooseTrack: ['เลือกเพลง', 'Choose a track'],
  librarySummary: ['12 เพลง · 4 เพลงต่อระดับ', '12 tracks · 4 per difficulty'],
  difficulty: ['ระดับความยาก', 'Difficulty'],
  all: ['ทั้งหมด', 'All'],
  easy: ['ง่าย', 'Easy'],
  normal: ['ปกติ', 'Normal'],
  hard: ['ยาก', 'Hard'],
  allTracks: ['เพลงทั้งหมด', 'All tracks'],
  filteredTracks: ['เพลงระดับ{level}', '{level} tracks'],
  privacy: ['ตรวจจับมือบนอุปกรณ์ของคุณ ภาพจากกล้องจะไม่ถูกส่งออกไป', 'Hand tracking runs locally. Camera footage stays on your device.'],
  sourceCode: ['ซอร์สโค้ด', 'Source code'],
  highScore: ['คะแนนสูงสุด', 'High score'],
  resetScores: ['ล้างคะแนน', 'Reset scores'],
  resetScoresTitle: ['ล้างคะแนนสูงสุดทุกเพลงไหม?', 'Reset all high scores?'],
  resetScoresDescription: ['คะแนนสูงสุดของทุกเพลงและทุกระดับที่บันทึกไว้ในเบราว์เซอร์นี้จะถูกล้าง และกู้คืนไม่ได้', 'This permanently clears every track’s high score across all difficulties in this browser.'],
  resetScoresConfirm: ['ล้างทั้งหมด', 'Reset all scores'],
  cancel: ['ยกเลิก', 'Cancel'],
  scoresCleared: ['ล้างคะแนนสูงสุดทุกเพลงแล้ว', 'All high scores cleared.'],
  resetScoresError: ['ล้างคะแนนไม่สำเร็จ ลองอีกครั้ง', 'Could not clear the scores. Try again.'],
  index: ['นิ้วชี้', 'Index'],
  middle: ['นิ้วกลาง', 'Middle'],
  ring: ['นิ้วนาง', 'Ring'],
  pinky: ['นิ้วก้อย', 'Pinky'],
  practiceSubtitle: ['ฝึกแตะทีละนิ้ว', 'Practice one finger at a time'],
  pause: ['พักเกม', 'Pause'],
  paused: ['พักเกม', 'Paused'],
  helpPatterns: ['โน้ตคู่ให้แตะสองนิ้วที่กำหนดกับนิ้วโป้งพร้อมกัน โน้ตยาวให้แตะค้างจนแถบหมด', 'For linked notes, touch the two marked fingers to your thumb together. For long notes, hold the touch until the bar ends.'],
  chordLegend: ['โน้ตเชื่อม = แตะสองนิ้วพร้อมกัน', 'Linked notes = tap two fingers together'],
  holdLegend: ['โน้ตยาว = แตะค้าง', 'Long note = hold the touch'],
  HOLD: ['ค้างไว้', 'Hold'],
  playfield: ['สนามจังหวะ', 'Playfield'],
  score: ['คะแนน', 'Score'],
  combo: ['คอมโบ', 'Combo'],
  accuracy: ['ความแม่นยำ', 'Accuracy'],
  time: ['เวลา', 'Time'],
  step: ['ขั้นที่ {current} / {total}', 'Step {current} / {total}'],
  practicePace: ['ฝึกได้ตามจังหวะของคุณ', 'Practice at your own pace'],
  practiceTouch: ['แตะ{finger}กับนิ้วโป้ง', 'Tap your {finger} finger to your thumb'],
  practiceTip: ['ขยับปลายนิ้วมาเกือบชิดกัน แล้วแยกนิ้วออก', 'Bring the tips close together, then separate them.'],
  wrongFinger: ['แตะเฉพาะนิ้วตามสีที่สว่างอยู่', 'Touch only the highlighted finger.'],
  cameraTitle: ['กล้องและตำแหน่งมือ', 'Camera and hand position'],
  cameraWaiting: ['รอเปิดกล้อง', 'Camera off'],
  cameraWaitingTip: ['เปิดกล้องเพื่อเริ่มตรวจจับมือ', 'Enable the camera to start hand tracking.'],
  cameraOpening: ['กำลังเปิด', 'Opening camera'],
  cameraStartingTip: ['กดอนุญาตเมื่อเบราว์เซอร์ขอเปิดกล้อง', 'Allow access when your browser asks for the camera.'],
  handDetected: ['เห็นมือแล้ว', 'Hand detected'],
  finishingTrack: ['เพลงใกล้จบ', 'Finishing track'],
  finishingTrackTip: ['ผ่านโน้ตสุดท้ายแล้ว รอเพลงจบเพื่อดูผล', 'The last note has passed. Results will appear when the track ends.'],
  positionHand: ['จัดตำแหน่งมือ', 'Position your hand'],
  cameraMissingTip: ['ยกมือข้างเดียวไว้กลางกรอบ ให้กล้องเห็นตั้งแต่ข้อมือถึงปลายนิ้ว', 'Hold one hand in the center. Keep your wrist and fingertips in view.'],
  cameraEdgeTip: ['ขยับมือเข้ากลางกรอบ ให้เห็นข้อมือและปลายนิ้วครบ', 'Move your hand to the center so your wrist and fingertips are visible.'],
  cameraSmallTip: ['ขยับมือเข้าใกล้กล้องอีกนิด ให้ยังเห็นมือทั้งมือ', 'Move a little closer while keeping your whole hand in view.'],
  cameraAngleTip: ['หันฝ่ามือเข้าหากล้องตรง ๆ และแยกนิ้วออกเล็กน้อย', 'Face your palm toward the camera and spread your fingers slightly.'],
  cameraReadyTip: ['เห็นมือชัดแล้ว ขยับปลายนิ้วมาเกือบชิดนิ้วโป้งตามสีของช่อง', 'Hand detected. Bring the matching fingertip close to your thumb.'],
  cameraGuide: ['จัดมือก่อนเริ่ม', 'Position your hand'],
  cameraGuideLight: ['วางกล้องให้นิ่งและให้แสงส่องมาที่มือ', 'Keep the camera steady and light your hand clearly.'],
  cameraGuidePalm: ['ยกมือข้างเดียว หันฝ่ามือเข้ากล้อง ให้เห็นตั้งแต่ข้อมือถึงปลายนิ้ว', 'Hold up one hand with your palm facing the camera. Keep the wrist and fingertips visible.'],
  cameraGuideTips: ['ให้กล้องเห็นปลายนิ้วชัด ๆ ตอนขยับนิ้วเข้าหานิ้วโป้ง', 'Keep your fingertips visible as you move them toward your thumb.'],
  cameraUnavailable: ['กล้องไม่พร้อม', 'Camera unavailable'],
  cameraDenied: ['อนุญาตให้เว็บไซต์ใช้กล้องจากเมนูข้างแถบที่อยู่ แล้วกดลองอีกครั้ง', 'Allow camera access from the menu next to the address bar, then try again.'],
  cameraNotFound: ['ไม่พบกล้อง ลองเชื่อมต่อกล้องแล้วกดลองอีกครั้ง', 'No camera found. Connect a camera and try again.'],
  cameraUnreadable: ['เปิดกล้องไม่ได้ ลองปิดแอปอื่นที่ใช้กล้องแล้วกดลองอีกครั้ง', 'The camera could not open. Close other apps using it and try again.'],
  cameraInsecure: ['เปิดผ่าน localhost หรือ HTTPS เพื่อให้เบราว์เซอร์เข้าถึงกล้องได้', 'Open the site over HTTPS or on localhost to use your camera.'],
  cameraDisconnected: ['กล้องหยุดทำงาน ลองเชื่อมต่อแล้วเปิดกล้องอีกครั้ง', 'The camera disconnected. Reconnect it and try again.'],
  cameraModelFailed: ['โหลดระบบตรวจจับมือไม่ได้ กดลองอีกครั้งเพื่อเปิดกล้องใหม่', 'Hand tracking failed to load. Try opening the camera again.'],
  retryCamera: ['ลองเปิดกล้องอีกครั้ง', 'Retry camera'],
  countdownTip: ['เตรียมมือให้อยู่ในกรอบ', 'Keep your hand in frame'],
  pausedTip: ['ยกมือกลับเข้ากล้องเพื่อนับถอยหลังและเล่นต่อ', 'Bring your hand back to count down and resume.'],
  manualPauseTip: ['เมื่อพร้อมแล้ว กดเล่นต่อ', 'Select Resume when you are ready.'],
  resume: ['เล่นต่อ', 'Resume'],
  retryAudio: ['ลองโหลดเพลงอีกครั้ง', 'Retry track'],
  audioFailed: ['โหลดเพลงไม่สำเร็จ', 'The track could not load.'],
  enableAudio: ['เปิดเสียง', 'Enable audio'],
  enableAudioTip: ['แตะเพื่อเปิดเสียงให้เกมเล่นต่อได้', 'Enable audio to resume the game.'],
  loadingTrack: ['กำลังโหลดเพลง', 'Loading track'],
  resultTitle: ['จบเพลงแล้ว', 'Track complete'],
  newRecord: ['สถิติใหม่ของคุณ', 'New high score'],
  bestCombo: ['คอมโบสูงสุด', 'Best combo'],
  PERFECT: ['เป๊ะ', 'Perfect'],
  GOOD: ['ดี', 'Good'],
  MISS: ['พลาด', 'Miss'],
  backToTracks: ['กลับคลังเพลง', 'Back to tracks'],
  playAgain: ['เล่นอีกครั้ง', 'Play again'],
  practiceComplete: ['ฝึกครบทั้ง 4 นิ้วแล้ว', 'All four fingers complete'],
  practiceCompleteTip: ['เลือกเพลงเพื่อเล่นกับโน้ตที่เลื่อนตามจังหวะ', 'Choose a track to tap along to the notes.'],
  practiceAgain: ['ฝึกอีกครั้ง', 'Practice again'],
};

const preferenceKey = 'neurotap:language';
let language = 'th';
try {
  if (localStorage.getItem(preferenceKey) === 'en') language = 'en';
} catch {
  // Language can still be changed for the current session.
}

const numbers = {
  th: new Intl.NumberFormat('th-TH'),
  en: new Intl.NumberFormat('en-US'),
};

export const currentLanguage = () => language;
export const formatScore = value => numbers[language].format(value);

export function t(key, values = {}) {
  return messages[key][language === 'th' ? 0 : 1]
    .replace(/\{(\w+)\}/g, (_, name) => values[name]);
}

export const label = key => `<span data-i18n="${key}">${t(key)}</span>`;

export function setLanguage(next) {
  if (next !== 'th' && next !== 'en') return;
  language = next;
  try {
    localStorage.setItem(preferenceKey, next);
  } catch {
    // The language selection remains active for the current page.
  }
}

export function translatePage(root) {
  document.documentElement.lang = language;
  document.querySelector('meta[name="description"]').content = t('description');
  document.querySelector('#splash')?.setAttribute('aria-label', t('loading'));
  root.querySelectorAll('[data-i18n]').forEach(element => {
    element.textContent = t(element.dataset.i18n);
  });
  root.querySelectorAll('[data-i18n-label]').forEach(element => {
    element.setAttribute('aria-label', t(element.dataset.i18nLabel));
  });
  root.querySelectorAll('[data-language]').forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.language === language));
  });
}
