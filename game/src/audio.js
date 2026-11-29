/* Lullock — all sound is generated here with WebAudio. No audio files, no
   network: a soft night drone, a quiet chime when a mote rests, and a slow
   swell that follows the breathing cue. Everything starts quiet and only
   gets quieter. */

import { CONFIG } from './config.js';

export class NightAudio {
  constructor() {
    this.ctx = null;          // created on the first gesture (autoplay policy)
    this.droneGain = null;
    this.breathGain = null;
    this.muted = false;
    this.quiet = 0;           // 0 = first turn, 1 = every mote at rest
    this._level = 0;          // smoothed quiet, eased toward this.quiet
  }

  /* Call from any pointer or key gesture. Safe to call repeatedly. */
  unlock() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    let ctx;
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
    } catch {
      return; // no audio on this machine: the game stays silent, never fails
    }
    this.ctx = ctx;

    // Night drone: two low sines a fifth apart, through a low-pass filter,
    // breathing almost imperceptibly on a slow LFO. Barely there by design.
    const drone = ctx.createGain();
    drone.gain.value = 0;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 320;
    const oscA = ctx.createOscillator();
    oscA.type = 'sine';
    oscA.frequency.value = 98; // G2
    const oscB = ctx.createOscillator();
    oscB.type = 'sine';
    oscB.frequency.value = 147; // D3, a fifth above
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.07; // one slow swell every ~14 seconds
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.012;
    lfo.connect(lfoGain);
    lfoGain.connect(drone.gain);
    oscA.connect(filter);
    oscB.connect(filter);
    filter.connect(drone);
    drone.connect(ctx.destination);
    oscA.start();
    oscB.start();
    lfo.start();
    this.droneGain = drone;
    this._applyDrone();

    // Breath swell: a single soft sine that the breathing cue raises and
    // lowers with the circle. Silent until the cue begins.
    const breath = ctx.createGain();
    breath.gain.value = 0;
    const breathOsc = ctx.createOscillator();
    breathOsc.type = 'sine';
    breathOsc.frequency.value = 196; // G3, soft and high enough to feel airy
    breathOsc.connect(breath);
    breath.connect(ctx.destination);
    breathOsc.start();
    this.breathGain = breath;
  }

  /* How far the session has quieted: 0 at the first turn, 1 at rest. */
  setQuiet(q) {
    this.quiet = Math.min(1, Math.max(0, q));
    this._applyDrone();
  }

  /* Follow the breathing circle: swell in, fade out. phase 0..1 of a breath. */
  setBreathSwell(amount) {
    if (!this.breathGain) return;
    const target = this.muted ? 0 : amount * 0.02;
    this.breathGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.8);
  }

  /* A mote resting: one soft pluck, lower and quieter as the night deepens. */
  chime(step) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    // A slow pentatonic descent: each resting mote sounds a little lower.
    const scale = [523.25, 493.88, 440.0, 392.0, 349.23, 311.13, 293.66];
    osc.frequency.value = scale[Math.min(step, scale.length - 1)];
    const gain = this.ctx.createGain();
    const peak = 0.07 * (1 - step * 0.09);
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(peak, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 2.4);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + 2.5);
  }

  setMuted(muted) {
    this.muted = muted;
    this._applyDrone();
    if (this.breathGain && this.ctx) {
      this.breathGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.2);
    }
  }

  _applyDrone() {
    if (!this.droneGain || !this.ctx) return;
    // Ease the smoothed level toward the target so volume never jumps.
    this._level += (this.quiet - this._level) * 0.08;
    const vol = CONFIG.droneStart + (CONFIG.droneEnd - CONFIG.droneStart) * this._level;
    this.droneGain.gain.setTargetAtTime(this.muted ? 0 : vol, this.ctx.currentTime, 1.2);
  }
}
