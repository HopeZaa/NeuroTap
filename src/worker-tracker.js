export function createWorkerTracker() {
  const worker = new Worker(new URL('./hand-worker.js', import.meta.url));
  let request;
  let closed = false;

  function finish(error, value) {
    if (!request) return;
    const { resolve, reject, timer } = request;
    request = null;
    clearTimeout(timer);
    if (error) reject(error);
    else resolve(value);
  }

  function waitForReply(timeout) {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => finish(new Error('Hand tracking worker timed out')), timeout);
      request = { resolve, reject, timer };
    });
  }

  worker.onmessage = ({ data }) => {
    if (data.type === 'error') finish(new Error(data.message));
    else finish(null, data.landmarks);
  };
  worker.onerror = event => {
    event.preventDefault();
    finish(new Error(event.message || 'Hand tracking worker stopped'));
  };
  worker.onmessageerror = () => finish(new Error('Could not read the tracking result'));

  return {
    ready: waitForReply(20000),
    async detect(video, timestamp) {
      const frame = await createImageBitmap(video);
      if (closed) {
        frame.close();
        return;
      }
      const reply = waitForReply(1500);
      try {
        worker.postMessage({ frame, timestamp }, [frame]);
      } catch (error) {
        frame.close();
        finish(error);
      }
      return reply;
    },
    close() {
      if (closed) return;
      closed = true;
      worker.terminate();
      finish(new Error('Hand tracking worker closed'));
    },
  };
}
