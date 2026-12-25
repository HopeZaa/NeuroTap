export default {
  worker: {
    // MediaPipe's WASM loader uses importScripts in a classic worker.
    rollupOptions: { output: { inlineDynamicImports: true } },
  },
};
