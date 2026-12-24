export const fingers = [
  { id: 'index', color: '#c5fa76', tip: 8, threshold: .26 },
  { id: 'middle', color: '#fbb478', tip: 12, threshold: .30 },
  { id: 'ring', color: '#fd9bd6', tip: 16, threshold: .26 },
  { id: 'pinky', color: '#89dcff', tip: 20, threshold: .26 },
];
export const tapConfirmationSeconds = .045;

export function hasExtraFingers(expected, contacts) {
  return contacts.some((touching, index) => touching && !expected.includes(index));
}

export function matchesFingers(expected, contacts) {
  return expected.every(index => contacts[index]) && !hasExtraFingers(expected, contacts);
}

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
    const active = state.map(finger => finger.held);
    const contacts = distances.map((distance, i) => active[i] || distance <= fingers[i].threshold);
    return { taps, active, contacts };
  }

  return { reset, update };
}
