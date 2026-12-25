function reportError(error) {
  self.postMessage({ type: 'error', message: error instanceof Error ? error.message : String(error) });
}

async function start() {
  const { loadTracker } = await import('./hand-model.js');
  const tracker = await loadTracker();
  self.onmessage = ({ data: { frame, timestamp } }) => {
    try {
      const { landmarks } = tracker.detectForVideo(frame, timestamp);
      self.postMessage({ type: 'frame', landmarks: landmarks[0] });
    } catch (error) {
      reportError(error);
    } finally {
      frame.close();
    }
  };
  self.postMessage({ type: 'ready' });
}

void start().catch(reportError);
