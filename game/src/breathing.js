/* Lullock — the closing breathing cue. Four slow breaths, then goodnight.
   In 4s, hold 1s, out 5s: ten seconds a breath, forty seconds to switch off.
   The circle grows as you breathe in and shrinks as you breathe out. */

import { CONFIG } from './config.js';

export class BreathingCue {
  constructor() {
    this.elapsed = 0;
    this.phase = 'in';       // 'in' | 'hold' | 'out'
    this.phaseElapsed = 0;
    this.breath = 0;         // completed breaths
    this.done = false;
  }

  get breathLength() {
    return CONFIG.breathIn + CONFIG.breathHold + CONFIG.breathOut;
  }

  update(dt) {
    if (this.done) return;
    this.elapsed += dt;
    this.phaseElapsed += dt;
    const inT = CONFIG.breathIn;
    const holdT = CONFIG.breathHold;
    const outT = CONFIG.breathOut;
    if (this.phase === 'in' && this.phaseElapsed >= inT) {
      this.phase = 'hold';
      this.phaseElapsed = 0;
    } else if (this.phase === 'hold' && this.phaseElapsed >= holdT) {
      this.phase = 'out';
      this.phaseElapsed = 0;
    } else if (this.phase === 'out' && this.phaseElapsed >= outT) {
      this.breath++;
      if (this.breath >= CONFIG.breaths) {
        this.done = true;
        return;
      }
      this.phase = 'in';
      this.phaseElapsed = 0;
    }
  }

  /* Circle size 0..1: grows while breathing in, rests, shrinks breathing out. */
  get circleSize() {
    const ease = (t) => t * t * (3 - 2 * t); // smoothstep: never a sudden edge
    if (this.phase === 'in') return 0.35 + 0.65 * ease(this.phaseElapsed / CONFIG.breathIn);
    if (this.phase === 'hold') return 1;
    return 1 - 0.65 * ease(this.phaseElapsed / CONFIG.breathOut);
  }

  /* 0..1 swell for the breath tone: rises with the in-breath, falls away. */
  get swell() {
    if (this.phase === 'in') return this.phaseElapsed / CONFIG.breathIn;
    if (this.phase === 'hold') return 1;
    return 1 - this.phaseElapsed / CONFIG.breathOut;
  }

  get line() {
    if (this.phase === 'in') return 'breathe in…';
    if (this.phase === 'hold') return 'hold…';
    return '…and out';
  }

  get counter() {
    if (this.done) return '';
    return `breath ${Math.min(this.breath + 1, CONFIG.breaths)} of ${CONFIG.breaths}`;
  }
}
