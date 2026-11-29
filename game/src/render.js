/* Lullock — everything the eye sees, drawn on one canvas. A night sky with
   slowly twinkling stars, a sleepy moon, the ring with its motes and
   hollows, and the breathing circle that closes the session. The palette
   stays low-contrast and readable as it darkens: nothing flashes. */

import { CONFIG, PALETTE } from './config.js';

function mix(a, b, t) {
  return a.map((v, i) => Math.round(v + (b[i] - v) * t));
}

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.w = 0;
    this.h = 0;
    this.dpr = 1;
    // Stars are placed once, then only their twinkle changes.
    this.stars = [];
    for (let i = 0; i < 130; i++) {
      const s = Math.sin(i * 127.1) * 43758.5453;
      const c = Math.cos(i * 311.7) * 43758.5453;
      this.stars.push({
        x: (s - Math.floor(s)),
        y: (c - Math.floor(c)) * 0.75,
        r: 0.6 + ((s * 7.3) % 1 + 1) % 1 * 1.1,
        phase: ((s * 13.7) % 1 + 1) % 1 * Math.PI * 2,
        speed: 0.12 + (((c * 5.1) % 1 + 1) % 1) * 0.2,
      });
    }
  }

  resize(w, h, dpr) {
    this.w = w;
    this.h = h;
    this.dpr = dpr;
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
  }

  get center() {
    return { x: this.w / 2, y: this.h * 0.46 };
  }

  get radius() {
    return Math.min(this.w, this.h) * 0.30;
  }

  draw(state, time) {
    const { ctx } = this;
    const { w, h } = this;
    const bright = state.brightness; // 1.0 bright opening → 0.38 at rest
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this._drawSky(bright);
    this._drawStars(bright, time);
    this._drawMoon(bright, time);
    if (state.mode === 'playing' || state.mode === 'settling') {
      this._drawRing(state, bright);
    }
    if (state.mode === 'breathing' || state.mode === 'goodnight') {
      this._drawBreath(state, bright, time);
    }
  }

  _drawSky(bright) {
    const { ctx, w, h } = this;
    const top = mix(PALETTE.skyTop, [5, 7, 16], 1 - bright);
    const bottom = mix(PALETTE.skyBottom, [10, 13, 28], 1 - bright);
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, `rgb(${top})`);
    g.addColorStop(1, `rgb(${bottom})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }

  _drawStars(bright, time) {
    const { ctx, w, h } = this;
    for (const s of this.stars) {
      // A slow twinkle: each star breathes on its own unhurried rhythm.
      const tw = 0.55 + 0.45 * Math.sin(time * s.speed + s.phase);
      ctx.globalAlpha = 0.75 * bright * tw;
      ctx.fillStyle = '#e8ecf7';
      ctx.beginPath();
      ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  _drawMoon(bright, time) {
    const { ctx } = this;
    // The moon watches from the upper-left, clear of the title and the ring.
    const x = this.w * 0.15;
    const y = this.h * 0.17;
    const r = Math.min(this.w, this.h) * 0.085;
    const my = y;
    // A halo that dims with the night, and a moon that slowly closes its eye.
    const glow = ctx.createRadialGradient(x, my, r * 0.4, x, my, r * 3.2);
    glow.addColorStop(0, `rgba(242, 234, 216, ${0.16 * bright})`);
    glow.addColorStop(1, 'rgba(242, 234, 216, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, my, r * 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 0.55 + 0.45 * bright;
    ctx.fillStyle = PALETTE.moon;
    ctx.beginPath();
    ctx.arc(x, my, r, 0, Math.PI * 2);
    ctx.fill();
    // Two closed eyes and a small resting mouth: the moon is asleep.
    ctx.globalAlpha = 0.5 * bright + 0.15;
    ctx.strokeStyle = '#2a3352';
    ctx.lineWidth = Math.max(1.5, r * 0.045);
    ctx.lineCap = 'round';
    const eyeY = my - r * 0.08;
    for (const dx of [-r * 0.38, r * 0.38]) {
      ctx.beginPath();
      ctx.arc(x + dx, eyeY, r * 0.16, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(x, my + r * 0.32, r * 0.14, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  _drawRing(state, bright) {
    const { ctx } = this;
    const { x, y } = this.center;
    const R = this.radius;
    // The ring itself: a thin, quiet circle.
    ctx.globalAlpha = 0.75 * bright + 0.1;
    ctx.strokeStyle = PALETTE.ring;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, R, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;

    // Hollows: soft open arcs waiting for their mote.
    for (const mote of state.puzzle.motes) {
      const a = mote.hollow;
      const hx = x + Math.cos(a) * R;
      const hy = y + Math.sin(a) * R;
      ctx.globalAlpha = mote.settled ? 0.9 : 0.55 * bright + 0.15;
      ctx.strokeStyle = PALETTE.hollow;
      ctx.lineWidth = mote.settled ? 3 : 2;
      ctx.beginPath();
      ctx.arc(hx, hy, 13, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    // Motes: warm fireflies riding the ring, glowing until they rest.
    for (const mote of state.puzzle.motes) {
      const a = state.puzzle.moteAngle(mote);
      const mx = x + Math.cos(a) * R;
      const my = y + Math.sin(a) * R;
      const settled = mote.settled;
      const glowR = settled ? 26 : 20;
      const glow = ctx.createRadialGradient(mx, my, 0, mx, my, glowR);
      const alpha = settled ? 0.5 : 0.55 * bright + 0.15;
      glow.addColorStop(0, `rgba(255, 217, 160, ${alpha})`);
      glow.addColorStop(1, 'rgba(255, 217, 160, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(mx, my, glowR, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = settled ? 0.95 : 0.6 + 0.4 * bright;
      ctx.fillStyle = PALETTE.mote;
      ctx.beginPath();
      ctx.arc(mx, my, settled ? 7 : 8.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  }

  _drawBreath(state, bright, time) {
    const { ctx } = this;
    const { x, y } = this.center;
    const cue = state.breath;
    const base = Math.min(this.w, this.h) * 0.16;
    const r = base * cue.circleSize;
    const pulse = 0.5 + 0.5 * Math.sin(time * 0.6);
    // Outer halo, then the breathing circle itself.
    const halo = ctx.createRadialGradient(x, y, r * 0.4, x, y, r * 1.9);
    halo.addColorStop(0, `rgba(255, 217, 160, ${0.10 + 0.05 * pulse})`);
    halo.addColorStop(1, 'rgba(255, 217, 160, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(x, y, r * 1.9, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 0.9;
    ctx.strokeStyle = PALETTE.mote;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;

    ctx.fillStyle = PALETTE.text;
    ctx.textAlign = 'center';
    ctx.font = `300 ${Math.round(Math.min(this.w, this.h) * 0.045)}px Georgia, serif`;
    if (state.mode === 'breathing') {
      ctx.fillText(cue.line, x, y + r + 64);
      ctx.globalAlpha = 0.75;
      ctx.font = `300 ${Math.round(Math.min(this.w, this.h) * 0.024)}px Georgia, serif`;
      ctx.fillText(cue.counter, x, y + r + 98);
      ctx.globalAlpha = 1;
    } else {
      ctx.fillText('Goodnight.', x, y + r + 64);
      ctx.globalAlpha = 0.75;
      ctx.font = `300 ${Math.round(Math.min(this.w, this.h) * 0.024)}px Georgia, serif`;
      ctx.fillText('the motes are resting. so can you.', x, y + r + 98);
      ctx.globalAlpha = 1;
    }
  }
}
