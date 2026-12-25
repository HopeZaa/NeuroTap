import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';
import simdLoader from '../node_modules/@mediapipe/tasks-vision/wasm/vision_wasm_internal.js?url';
import simdBinary from '../node_modules/@mediapipe/tasks-vision/wasm/vision_wasm_internal.wasm?url';
import basicLoader from '../node_modules/@mediapipe/tasks-vision/wasm/vision_wasm_nosimd_internal.js?url';
import basicBinary from '../node_modules/@mediapipe/tasks-vision/wasm/vision_wasm_nosimd_internal.wasm?url';
import { analyzeHand, createPinchTracker, fingers } from './gestures.js';

const links = [
  [0, 1, 2, 3, 4], [0, 5, 6, 7, 8], [0, 5, 9, 10, 11, 12],
  [9, 13, 14, 15, 16], [0, 17, 13], [17, 18, 19, 20],
];

export function drawHand(context, points, active = [], width = 3) {
  context.save();
  context.lineWidth = width;
  context.lineJoin = 'round';
  context.lineCap = 'round';
  context.strokeStyle = '#c7fa91';
  context.shadowColor = '#99f788';
  context.shadowBlur = width * 2;
  for (const link of links) {
    context.beginPath();
    link.forEach((id, index) => {
      const { x, y } = points[id];
      if (index === 0) context.moveTo(x, y);
      else context.lineTo(x, y);
    });
    context.stroke();
  }
  points.forEach(({ x, y }, id) => {
    const finger = fingers.findIndex(({ tip }) => tip === id);
    context.fillStyle = fingers[finger]?.color ?? '#eafddd';
    context.beginPath();
    context.arc(x, y, width * (active[finger] ? 2.7 : finger >= 0 ? 1.8 : 1.15), 0, Math.PI * 2);
    context.fill();
  });
  context.restore();
}

async function loadTracker() {
  const useSimd = await FilesetResolver.isSimdSupported();
  return HandLandmarker.createFromOptions({
    wasmLoaderPath: useSimd ? simdLoader : basicLoader,
    wasmBinaryPath: useSimd ? simdBinary : basicBinary,
  }, {
    baseOptions: { modelAssetPath: `${import.meta.env.BASE_URL}models/hand_landmarker.task`, delegate: 'CPU' },
    runningMode: 'VIDEO',
    numHands: 1,
    minHandDetectionConfidence: .6,
    minHandPresenceConfidence: .6,
    minTrackingConfidence: .6,
  });
}

export function cameraError(error) {
  if (error.name === 'NotAllowedError' || error.name === 'SecurityError') {
    return 'cameraDenied';
  }
  if (error.name === 'NotFoundError') return 'cameraNotFound';
  if (error.name === 'NotReadableError' || error.name === 'AbortError') {
    return 'cameraUnreadable';
  }
  return error.messageKey ?? 'cameraModelFailed';
}

export class Camera {
  constructor(video, canvas, onFrame, onError) {
    Object.assign(this, { video, canvas, onFrame, onError });
    this.context = canvas.getContext('2d');
    this.pinches = createPinchTracker();
    this.closed = false;
    this.lastFrame = -1;
    this.lastDetection = -Infinity;
  }

  async start() {
    if (!navigator.mediaDevices?.getUserMedia) {
      throw Object.assign(new Error('Secure camera access unavailable'), {
        messageKey: 'cameraInsecure',
      });
    }
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: 'user' },
      audio: false,
    });
    if (this.closed) {
      stream.getTracks().forEach(track => track.stop());
      return;
    }

    this.stream = stream;
    this.video.srcObject = stream;
    stream.getVideoTracks()[0].addEventListener('ended', () => {
      if (!this.closed) {
        this.onError(Object.assign(new Error('Camera disconnected'), {
          messageKey: 'cameraDisconnected',
        }));
      }
    });
    await this.video.play();
    if (this.closed) return;

    const tracker = await loadTracker();
    if (this.closed) {
      tracker.close();
      return;
    }
    this.tracker = tracker;
    const scan = now => {
      if (this.closed) return;
      if (this.video.readyState >= 2 && this.video.currentTime !== this.lastFrame && now - this.lastDetection >= 30) {
        this.lastDetection = now;
        this.lastFrame = this.video.currentTime;
        try {
          this.detect(now);
        } catch (error) {
          this.onError(error);
          return;
        }
      }
      this.frame = requestAnimationFrame(scan);
    };
    this.frame = requestAnimationFrame(scan);
  }

  detect(now) {
    const width = this.video.videoWidth;
    const height = this.video.videoHeight;
    if (this.canvas.width !== width || this.canvas.height !== height) {
      this.canvas.width = width;
      this.canvas.height = height;
      this.canvas.parentElement.style.setProperty('--camera-aspect', `${width} / ${height}`);
    }
    const result = this.tracker.detectForVideo(this.video, now);
    const landmarks = result.landmarks[0];
    this.context.clearRect(0, 0, width, height);
    if (!landmarks) {
      this.pinches.reset();
      this.onFrame({ placement: 'missing', taps: [], active: [], contacts: [], now });
      return;
    }

    const { placement, points, distances } = analyzeHand(landmarks, width, height);
    if (placement !== 'ready') this.pinches.reset();
    const { active, taps, contacts } = placement === 'ready'
      ? this.pinches.update(distances)
      : { active: [], taps: [], contacts: [] };
    this.context.globalAlpha = placement === 'ready' ? 1 : .55;
    drawHand(this.context, points, active, width / 210);
    this.context.globalAlpha = 1;
    this.onFrame({ placement, taps, active, contacts, now });
  }

  stop() {
    if (this.closed) return;
    this.closed = true;
    cancelAnimationFrame(this.frame);
    this.tracker?.close();
    this.stream?.getTracks().forEach(track => track.stop());
    if (this.video.srcObject === this.stream) this.video.srcObject = null;
    this.context.clearRect(0, 0, this.canvas.width, this.canvas.height);
  }
}
