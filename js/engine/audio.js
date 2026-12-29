/**
 * StudioAudio synthesizes atmospheric parchment studio background music
 * and procedural sound effects using the Web Audio API.
 */
export class StudioAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.bgmRunning = false;
    this.bgmTimer = null;
    this.lastWarningTime = 0;
    this.wasInInk = false;
    this.completedLevels = new Set();
  }

  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    if (!this.bgmRunning) {
      this.startAmbientMusic();
    }
  }

  startAmbientMusic() {
    if (!this.ctx || this.bgmRunning) return;
    this.bgmRunning = true;
    const notes = [220, 261.63, 293.66, 329.63, 392.0]; // A minor pentatonic
    let step = 0;

    this.bgmTimer = setInterval(() => {
      if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = notes[step % notes.length] * (step % 4 === 0 ? 0.5 : 1);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.035, now + 0.3);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.8);
      osc.connect(gain).connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 1.85);
      step++;
    }, 1400);
  }

  #playTone(freq, duration, type = 'triangle', volume = 0.08, slideTo = null) {
    if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playThrottleAdjust() {
    this.#playTone(520, 0.06, 'square', 0.04, 640);
  }

  playEquipmentActivate() {
    this.#playTone(440, 0.18, 'triangle', 0.09, 660);
  }

  playInkSpill() {
    this.#playTone(160, 0.16, 'sine', 0.08, 95);
  }

  playPressureWarning() {
    const nowMs = performance.now();
    if (nowMs - this.lastWarningTime < 900) return;
    this.lastWarningTime = nowMs;
    this.#playTone(310, 0.18, 'sawtooth', 0.05, 240);
  }

  playLevelComplete() {
    this.#playTone(440, 0.2, 'triangle', 0.09);
    setTimeout(() => this.#playTone(554.37, 0.22, 'triangle', 0.09), 110);
    setTimeout(() => this.#playTone(659.25, 0.35, 'triangle', 0.1), 220);
  }
}
