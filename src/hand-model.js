import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';
import simdLoader from '../node_modules/@mediapipe/tasks-vision/wasm/vision_wasm_internal.js?url';
import simdBinary from '../node_modules/@mediapipe/tasks-vision/wasm/vision_wasm_internal.wasm?url';
import basicLoader from '../node_modules/@mediapipe/tasks-vision/wasm/vision_wasm_nosimd_internal.js?url';
import basicBinary from '../node_modules/@mediapipe/tasks-vision/wasm/vision_wasm_nosimd_internal.wasm?url';

export async function loadTracker() {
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
