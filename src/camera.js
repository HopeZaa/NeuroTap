import { analyzeHand, createPinchTracker, fingers } from './gestures.js';
import { createWorkerTracker } from './worker-tracker.js';

// Allow jitter in a 30 fps stream while still sampling every other frame at 60 fps.
const frameInterval = .027;

const fingertipIds = new Set(fingers.map(({ tip }) => tip));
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
  context.beginPath();
  for (const link of links) {
    context.moveTo(points[link[0]].x, points[link[0]].y);
    for (let index = 1; index < link.length; index++) {
      const point = points[link[index]];
      context.lineTo(point.x, point.y);
    }
  }
  context.stroke();

  context.fillStyle = '#eafddd';
  context.beginPath();
  points.forEach(({ x, y }, id) => {
    if (!fingertipIds.has(id)) {
      const radius = width * 1.15;
      context.moveTo(x + radius, y);
      context.arc(x, y, radius, 0, Math.PI * 2);
    }
  });
  context.fill();

  fingers.forEach(({ tip, color }, index) => {
    const { x, y } = points[tip];
    context.fillStyle = color;
    context.beginPath();
    context.arc(x, y, width * (active[index] ? 2.7 : 1.8), 0, Math.PI * 2);
    context.fill();
  });
  context.restore();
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
    this.lastFrame = -Infinity;
    this.pendingAt = null;
    this.requestFrame = video.requestVideoFrameCallback?.bind(video) ?? requestAnimationFrame;
    this.cancelFrame = video.cancelVideoFrameCallback?.bind(video) ?? cancelAnimationFrame;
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

    if (typeof Worker === 'function' && typeof OffscreenCanvas === 'function' && typeof createImageBitmap === 'function') {
      try {
        this.workerTracker = createWorkerTracker();
        this.tracker = this.workerTracker;
        await this.workerTracker.ready;
      } catch {
        this.workerTracker?.close();
        this.workerTracker = null;
        if (!this.closed) await this.useMainThreadTracker();
      }
    } else {
      await this.useMainThreadTracker();
    }
    if (!this.closed) this.frame = this.requestFrame(this.scan);
  }

  async useMainThreadTracker() {
    const { loadTracker } = await import('./hand-model.js');
    if (this.closed) return;
    const tracker = await loadTracker();
    if (this.closed) {
      tracker.close();
      return;
    }
    this.tracker = {
      detect: (video, now) => tracker.detectForVideo(video, now).landmarks[0],
      close: () => tracker.close(),
    };
  }

  scan = (now, metadata) => {
    if (this.closed) return;
    this.frame = this.requestFrame(this.scan);
    const videoTime = metadata?.mediaTime ?? this.video.currentTime;
    if (this.pendingAt !== null || this.video.readyState < 2 || videoTime - this.lastFrame < frameInterval) return;
    this.lastFrame = videoTime;
    void this.detect(now);
  };

  async detect(capturedAt) {
    const width = this.video.videoWidth;
    const height = this.video.videoHeight;
    this.pendingAt = capturedAt;
    try {
      let landmarks;
      try {
        landmarks = await this.tracker.detect(this.video, capturedAt);
      } catch (error) {
        if (this.closed) return;
        if (!this.workerTracker) throw error;
        this.workerTracker.close();
        this.workerTracker = null;
        await this.useMainThreadTracker();
        return;
      }
      if (!this.closed) this.renderFrame(landmarks, width, height, capturedAt);
    } catch (error) {
      if (!this.closed) this.onError(error);
    } finally {
      this.pendingAt = null;
    }
  }

  renderFrame(landmarks, width, height, capturedAt) {
    const now = performance.now();
    if (this.canvas.width !== width || this.canvas.height !== height) {
      this.canvas.width = width;
      this.canvas.height = height;
      this.canvas.parentElement.style.aspectRatio = `${width} / ${height}`;
    }
    this.context.clearRect(0, 0, width, height);
    if (!landmarks) {
      this.pinches.reset();
      this.onFrame({ placement: 'missing', taps: [], active: [], contacts: [], now, capturedAt });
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
    this.onFrame({ placement, taps, active, contacts, now, capturedAt });
  }

  stop() {
    if (this.closed) return;
    this.closed = true;
    if (this.frame !== undefined) this.cancelFrame(this.frame);
    this.tracker?.close();
    this.stream?.getTracks().forEach(track => track.stop());
    if (this.video.srcObject === this.stream) this.video.srcObject = null;
    this.context.clearRect(0, 0, this.canvas.width, this.canvas.height);
  }
}
