export class Player {
  constructor(volume) {
    this.context = new AudioContext();
    this.gain = this.context.createGain();
    this.gain.gain.value = volume;
    this.gain.connect(this.context.destination);
    this.offset = 0;
  }

  async load(url, signal) {
    const response = await fetch(url, { signal });
    if (!response.ok) throw new Error('Track audio unavailable');
    this.buffer = await this.context.decodeAudioData(await response.arrayBuffer());
  }

  async unlock() {
    await this.context.resume();
  }

  get isRunning() {
    return this.context.state === 'running';
  }

  get time() {
    return this.source ? Math.max(this.offset, this.context.currentTime - this.startsAt + this.offset) : this.offset;
  }

  timeAt(timestamp) {
    const delay = Math.max(0, performance.now() - timestamp) / 1000;
    return Math.max(this.offset, this.time - delay);
  }

  start() {
    this.stop();
    this.source = this.context.createBufferSource();
    this.source.buffer = this.buffer;
    this.source.connect(this.gain);
    this.startsAt = this.context.currentTime;
    this.source.start(this.startsAt, this.offset);
  }

  stop() {
    if (!this.source) return;
    this.offset = this.time;
    this.source.stop();
    this.source.disconnect();
    this.source = null;
  }

  close() {
    this.stop();
    void this.context.close();
  }
}
