/* Lullock — the puzzle itself. One ring, seven motes, seven hollows.
   The player turns the ring slowly; a mote rests when it drifts into its
   hollow. Nothing can be done wrong: turning either way is fine, there is
   no wrong move, no hurry, no fail state. */

import { CONFIG } from './config.js';

function wrapAngle(a) {
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

export class Puzzle {
  constructor() {
    this.ringAngle = 0;        // the ring's current rotation
    this.velocity = 0;         // rad/s, always eased, always capped
    this.targetVelocity = 0;   // what the player's hands are asking for
    this.settled = 0;          // motes at rest
    this.onSettle = null;      // (moteIndex) => void
    this.motes = [];
    // Hollows sit evenly around the ring with a gentle jitter, so the
    // puzzle reads as a night sky, not a dial. Motes start scattered.
    for (let i = 0; i < CONFIG.motes; i++) {
      const base = (i / CONFIG.motes) * Math.PI * 2;
      const jitter = (Math.sin(i * 12.9898) * 43758.5453 % 1) * 0.35 - 0.175;
      const hollow = wrapAngle(base + jitter);
      const start = wrapAngle(hollow + Math.PI * (0.55 + (i % 3) * 0.22));
      this.motes.push({ angle: start, hollow, settled: false });
    }
  }

  /* Arrow keys ask for a slow, steady turn. */
  setKeyDirection(dir) {
    this.targetVelocity = dir * CONFIG.keyTurnSpeed;
  }

  /* Pointer drags ask for a turn that follows the hand, capped gentle. */
  setDragVelocity(radPerSecond) {
    const capped = Math.max(-CONFIG.maxTurnSpeed,
      Math.min(CONFIG.maxTurnSpeed, radPerSecond));
    this.targetVelocity = capped;
  }

  stopAsking() {
    this.targetVelocity = 0;
  }

  update(dt) {
    // Ease the real velocity toward what was asked: the ring glides to a
    // stop instead of halting, and a fast flick can never spin it.
    const ease = 1 - Math.pow(1 - CONFIG.velocityEase, dt * 60);
    this.velocity += (this.targetVelocity - this.velocity) * ease;
    this.ringAngle = wrapAngle(this.ringAngle + this.velocity * dt);

    for (let i = 0; i < this.motes.length; i++) {
      const mote = this.motes[i];
      if (mote.settled) continue;
      const world = wrapAngle(this.ringAngle + mote.angle);
      if (Math.abs(wrapAngle(world - mote.hollow)) < CONFIG.settleWindow) {
        mote.settled = true;
        mote.angle = wrapAngle(mote.hollow - this.ringAngle);
        this.settled++;
        if (this.onSettle) this.onSettle(i);
      }
    }
  }

  get done() {
    return this.settled >= CONFIG.motes;
  }

  /* World angle of a mote, for drawing. Settled motes stay in their hollow. */
  moteAngle(mote) {
    return mote.settled ? mote.hollow : wrapAngle(this.ringAngle + mote.angle);
  }

  reset() {
    const fresh = new Puzzle();
    this.ringAngle = fresh.ringAngle;
    this.velocity = 0;
    this.targetVelocity = 0;
    this.settled = 0;
    this.motes = fresh.motes;
  }
}
