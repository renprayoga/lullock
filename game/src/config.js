/* Lullock — tuning for one slow session. Every number here is a calm choice:
   the ring never turns fast, the light never jumps, the breaths are long. */

export const CONFIG = {
  motes: 7,                 // one resting mote per dimming step
  settleWindow: 0.055,      // radians: how close a mote must be to its hollow
  maxTurnSpeed: 0.30,       // rad/s — the ring can never spin, only drift
  keyTurnSpeed: 0.14,       // rad/s while an arrow key is held
  dragSmooth: 0.12,         // how gently the ring follows the pointer
  velocityEase: 0.06,       // how gently the ring slows to a stop
  dimPerMote: 1 / 7,        // each resting mote dims the scene one step
  brightStart: 1.0,         // scene brightness at the first turn
  brightEnd: 0.38,          // scene brightness when every mote rests
  dimLerp: 0.25,            // per-second easing toward the dim target: no jumps
  droneStart: 0.05,         // night-drone volume at the first turn
  droneEnd: 0.012,          // night-drone volume when every mote rests
  breaths: 4,               // slow breaths that close the session
  breathIn: 4,              // seconds, breathing in
  breathHold: 1,            // seconds, held at the top
  breathOut: 5,             // seconds, breathing out
  settlePause: 1.6,         // seconds of stillness before the breathing cue
};

export const PALETTE = {
  skyTop: [13, 18, 38],       // deep indigo night
  skyBottom: [26, 35, 64],
  moon: '#f2ead8',            // pale, sleepy moon
  mote: '#ffd9a0',            // warm amber firefly
  hollow: '#8f9bb8',          // soft lavender hollow
  ring: '#5d6a8c',
  text: '#d8dceb',
  textDim: '#9aa3bd',
};
