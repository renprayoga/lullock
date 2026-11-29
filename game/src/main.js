/* Lullock — boot, input and the session loop. One session, three quiet
   modes: playing (turn the ring, rest the motes), breathing (four slow
   breaths), goodnight. The scene dims and the sound quiets a little with
   every mote that rests, and the change is always gradual. */

import { CONFIG } from './config.js';
import { Puzzle } from './puzzle.js';
import { BreathingCue } from './breathing.js';
import { NightAudio } from './audio.js';
import { Renderer } from './render.js';

const canvas = document.getElementById('sky');
const hint = document.getElementById('hint');
const dots = document.getElementById('rest-dots');
const soundBtn = document.getElementById('sound-toggle');
const againBtn = document.getElementById('again');

const renderer = new Renderer(canvas);
const audio = new NightAudio();
const puzzle = new Puzzle();
let breath = null;

const state = {
  mode: 'playing',        // 'playing' | 'settling' | 'breathing' | 'goodnight'
  brightness: CONFIG.brightStart,
  dimTarget: CONFIG.brightStart,
  settleTimer: 0,
  time: 0,
};

const shot = new URLSearchParams(location.search).get('shot');

function dimTargetFor(settled) {
  return CONFIG.brightStart - (CONFIG.brightStart - CONFIG.brightEnd)
    * (settled / CONFIG.motes);
}

puzzle.onSettle = (i) => {
  audio.chime(puzzle.settled - 1);
  state.dimTarget = dimTargetFor(puzzle.settled);
  audio.setQuiet(puzzle.settled / CONFIG.motes);
  paintDots();
  if (puzzle.done) {
    state.mode = 'settling';
    state.settleTimer = 0;
  }
};

function paintDots() {
  dots.innerHTML = '';
  for (let i = 0; i < CONFIG.motes; i++) {
    const d = document.createElement('span');
    d.className = 'dot' + (i < puzzle.settled ? ' lit' : '');
    dots.appendChild(d);
  }
}

function resize() {
  renderer.resize(window.innerWidth, window.innerHeight,
    Math.min(window.devicePixelRatio || 1, 2));
}
window.addEventListener('resize', resize);
resize();
paintDots();

/* --- input: drag the ring, or arrow keys. Both are slow on purpose. --- */
let dragging = false;
let lastAngle = 0;
let lastMoveAt = 0;

function pointerAngle(e) {
  const c = renderer.center;
  return Math.atan2(e.clientY - c.y, e.clientX - c.x);
}

canvas.addEventListener('pointerdown', (e) => {
  audio.unlock();
  dragging = true;
  lastAngle = pointerAngle(e);
  lastMoveAt = performance.now();
  canvas.setPointerCapture(e.pointerId);
});

canvas.addEventListener('pointermove', (e) => {
  if (!dragging) return;
  const now = performance.now();
  const a = pointerAngle(e);
  let delta = a - lastAngle;
  while (delta > Math.PI) delta -= Math.PI * 2;
  while (delta < -Math.PI) delta += Math.PI * 2;
  const dt = Math.max((now - lastMoveAt) / 1000, 0.016);
  puzzle.setDragVelocity(delta / dt);
  lastAngle = a;
  lastMoveAt = now;
});

function endDrag() {
  dragging = false;
  puzzle.stopAsking();
}
canvas.addEventListener('pointerup', endDrag);
canvas.addEventListener('pointercancel', endDrag);

const keys = new Set();
window.addEventListener('keydown', (e) => {
  audio.unlock();
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    e.preventDefault();
    keys.add(e.key);
    updateKeyDirection();
  }
});
window.addEventListener('keyup', (e) => {
  keys.delete(e.key);
  updateKeyDirection();
});
function updateKeyDirection() {
  if (dragging) return;
  if (keys.has('ArrowLeft') && !keys.has('ArrowRight')) puzzle.setKeyDirection(-1);
  else if (keys.has('ArrowRight') && !keys.has('ArrowLeft')) puzzle.setKeyDirection(1);
  else puzzle.stopAsking();
}

/* --- quiet chrome: sound toggle, begin again. --- */
soundBtn.addEventListener('click', () => {
  audio.unlock();
  audio.setMuted(!audio.muted);
  soundBtn.textContent = audio.muted ? 'sound off' : 'sound on';
  soundBtn.setAttribute('aria-pressed', String(!audio.muted));
});

againBtn.addEventListener('click', () => {
  puzzle.reset();
  breath = null;
  state.mode = 'playing';
  state.dimTarget = CONFIG.brightStart;
  state.brightness = CONFIG.brightStart;
  audio.setQuiet(0);
  againBtn.hidden = true;
  hint.style.opacity = '';
  paintDots();
});

/* --- the loop: delta-timed, so a hidden tab never breaks the pacing. --- */
let last = performance.now();
function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.1);
  last = now;
  state.time += dt;

  // Ease the brightness toward its target: a mote's dimming arrives over
  // seconds, never in a jump.
  const k = 1 - Math.pow(1 - CONFIG.dimLerp, dt);
  state.brightness += (state.dimTarget - state.brightness) * k;

  if (state.mode === 'playing' || state.mode === 'settling') {
    puzzle.update(dt);
    hint.style.opacity = String(0.9 - (1 - state.brightness) * 1.4);
    if (state.mode === 'settling') {
      state.settleTimer += dt;
      if (state.settleTimer >= CONFIG.settlePause) {
        state.mode = 'breathing';
        breath = new BreathingCue();
        hint.style.opacity = '0';
      }
    }
  } else if (state.mode === 'breathing') {
    breath.update(dt);
    audio.setBreathSwell(breath.done ? 0 : breath.swell);
    if (breath.done) {
      state.mode = 'goodnight';
      audio.setBreathSwell(0);
      againBtn.hidden = false;
    }
  }

  renderer.draw({
    mode: state.mode,
    brightness: state.brightness,
    puzzle,
    breath,
  }, state.time);
  requestAnimationFrame(frame);
}

/* --- screenshot poses for the maker: ?shot=1 start, ?shot=2 dimmed mid-session,
   ?shot=3 the breathing cue. Real renders of this same code. --- */
function applyShot() {
  if (shot === '2') {
    // Five motes already at rest: the scene well dimmed, two still turning.
    for (let i = 0; i < 5; i++) puzzle.motes[i].settled = true;
    puzzle.settled = 5;
    state.dimTarget = dimTargetFor(5);
    state.brightness = dimTargetFor(5);
    audio.setQuiet(5 / CONFIG.motes);
    paintDots();
  } else if (shot === '3') {
    for (const m of puzzle.motes) m.settled = true;
    puzzle.settled = CONFIG.motes;
    state.dimTarget = CONFIG.brightEnd;
    state.brightness = CONFIG.brightEnd;
    state.mode = 'breathing';
    breath = new BreathingCue();
    breath.phase = 'in';
    breath.phaseElapsed = 2.4; // mid in-breath, circle visibly grown
    hint.style.transition = 'none'; // screenshots: hide the hint at once
    hint.style.opacity = '0';
    paintDots();
  }
}

applyShot();
requestAnimationFrame(frame);
