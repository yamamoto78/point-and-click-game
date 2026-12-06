// audio.js — every sound is synthesized with WebAudio. No audio files, no network.
// The context starts on the first click, so the game never plays before the player
// has touched it. A soft wind loop and a slow three-note motif carry the dusk mood.

export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.windStarted = false;
  }

  /** Create the context on the first user gesture; safe to call any time. */
  ensure() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') void this.ctx.resume();
      return;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    this.ctx = new AudioCtx();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.5;
    this.master.connect(this.ctx.destination);
    this.startWind();
    this.playMotif();
  }

  /** A low filtered-noise wind loop, quiet enough to sit under everything. */
  startWind() {
    if (this.windStarted || !this.ctx) return;
    this.windStarted = true;
    const len = this.ctx.sampleRate * 2;
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const source = this.ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 320;
    const gain = this.ctx.createGain();
    gain.gain.value = 0.045;
    const lfo = this.ctx.createOscillator();
    lfo.frequency.value = 0.11;
    const lfoGain = this.ctx.createGain();
    lfoGain.gain.value = 0.02;
    lfo.connect(lfoGain);
    lfoGain.connect(gain.gain);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    source.start();
    lfo.start();
  }

  /** A slow three-note motif on the title screen: D, F-sharp, A. */
  playMotif() {
    if (!this.ctx) return;
    const notes = [293.66, 369.99, 440.0];
    notes.forEach((freq, i) => {
      this.tone(freq, 0.5 + i * 0.55, 1.1, 'sine', 0.08);
    });
  }

  /** One oscillator note with a soft attack and decay. */
  tone(freq, startIn, duration, type = 'sine', volume = 0.12) {
    if (!this.ctx) return;
    const t0 = this.ctx.currentTime + startIn;
    const osc = this.ctx.createOscillator();
    osc.type = type;
    osc.frequency.value = freq;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(volume, t0 + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t0);
    osc.stop(t0 + duration + 0.05);
  }

  /** A short burst of filtered noise: footsteps, flint, waves. */
  noiseBurst(startIn, duration, filterFreq, volume = 0.15) {
    if (!this.ctx) return;
    const t0 = this.ctx.currentTime + startIn;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * duration));
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const source = this.ctx.createBufferSource();
    source.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = filterFreq;
    const gain = this.ctx.createGain();
    gain.gain.value = volume;
    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    source.start(t0);
  }

  click() {
    this.tone(660, 0, 0.08, 'triangle', 0.06);
  }

  step() {
    this.noiseBurst(0, 0.07, 500, 0.05);
  }

  pickup() {
    this.tone(523.25, 0, 0.14, 'sine', 0.12);
    this.tone(783.99, 0.09, 0.2, 'sine', 0.12);
  }

  unlock() {
    this.noiseBurst(0, 0.12, 300, 0.2);
    this.tone(196, 0.08, 0.18, 'triangle', 0.14);
    this.tone(392, 0.16, 0.22, 'sine', 0.1);
  }

  locked() {
    this.tone(140, 0, 0.12, 'square', 0.05);
    this.tone(110, 0.1, 0.16, 'square', 0.05);
  }

  talk() {
    this.tone(330, 0, 0.1, 'sine', 0.07);
    this.tone(415, 0.08, 0.12, 'sine', 0.06);
  }

  pour() {
    this.noiseBurst(0, 0.5, 900, 0.08);
    this.tone(220, 0.1, 0.4, 'sine', 0.05);
  }

  strike() {
    this.noiseBurst(0, 0.05, 3200, 0.25);
    this.noiseBurst(0.12, 0.05, 3200, 0.2);
  }

  ignite() {
    this.strike();
    this.noiseBurst(0.2, 0.9, 600, 0.12);
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => this.tone(f, 0.25 + i * 0.12, 0.6, 'sine', 0.1));
  }
}
