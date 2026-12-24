export const fingers = [
  { name: 'นิ้วชี้', color: '#c5fa76', tip: 8, threshold: .26 },
  { name: 'นิ้วกลาง', color: '#fbb478', tip: 12, threshold: .30 },
  { name: 'นิ้วนาง', color: '#fd9bd6', tip: 16, threshold: .26 },
  { name: 'นิ้วก้อย', color: '#89dcff', tip: 20, threshold: .26 },
];
const releaseGap = .075;
const quickTapMargin = .05;

export function analyzeHand(landmarks, width, height) {
  const points = landmarks.map(({ x, y }) => ({ x: x * width, y: y * height }));
  const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const palmLength = distance(points[0], points[9]);
  const palmWidth = distance(points[5], points[17]);
  const size = Math.max(palmLength, palmWidth);
  const distances = fingers.map(({ tip }) => distance(points[4], points[tip]) / Math.max(size, 1));
  let placement = 'ready';
  if (landmarks.some(({ x, y }) => x < .035 || x > .965 || y < .035 || y > .965)) placement = 'edge';
  else if (size < Math.min(width, height) * .12) placement = 'small';
  else if (palmWidth < palmLength * .40 || palmLength < palmWidth * .34) placement = 'angle';
  return { points, distances, placement };
}

export function createPinchTracker() {
  const state = fingers.map(() => ({ held: false, armed: false, near: false }));

  function reset() {
    state.forEach(finger => Object.assign(finger, { held: false, armed: false, near: false }));
  }

  function update(distances) {
    const taps = [];
    distances.forEach((distance, i) => {
      const finger = state[i];
      const { threshold } = fingers[i];
      if (distance >= threshold + releaseGap) {
        finger.held = false;
        finger.armed = true;
        finger.near = false;
        return;
      }

      if (finger.held || !finger.armed) return;
      // Count a close tap immediately. Near the threshold, confirm it in a second frame.
      const near = distance <= threshold;
      if (near && (finger.near || distance <= threshold - quickTapMargin)) {
        finger.held = true;
        taps.push(i);
      }
      finger.near = near;
    });
    return { taps, active: state.map(finger => finger.held) };
  }

  return { reset, update };
}
