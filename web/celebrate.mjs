// The Flood Line's moments of success and the gauge of the leg in progress (#70, #71, docs/feedback.md).
// Drawing only: every value comes from the C night (src/line.c) through app.mjs. Nothing here changes
// the turn, the cell, the mark or the judgement, and no random numbers are used.
import { obs } from './i18n.mjs';

/** How long the mark-held burst fills the line, in seconds of the page clock. */
export const BURST_SECONDS = 2.4;
/** Charge at which the gauge ring is full (the same scale as the cell bar of the side panel). */
const FULL_CELL = 0.8;
/** The catch arm reaches this far from the mark (PARK_DX of src/line.c). */
const PARK_DX = 1.0;
/** And takes only a turn read slower than this (PARK_V of src/line.c). */
const PARK_V = 0.08;

const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * The mark-held burst over the whole line: a green wash, ripples running out from the mark along the
 * posts, spray on golden-angle spokes and the leg number in large type. With reduced motion the wash and
 * the words stand still.
 * @param {CanvasRenderingContext2D} ctx
 * @param {{ w: number, h: number, mx: number, my: number }} at line size and the held mark
 * @param {number} age seconds since the mark was held
 * @param {number} leg legs held so far (1..4; first light has its own ending)
 */
export function drawBurst(ctx, { w, h, mx, my }, age, leg) {
  if (age < 0 || age > BURST_SECONDS) return;
  const still = reduceMotion(),
    k = age / BURST_SECONDS,
    fade = still ? 1 - k * 0.5 : 1 - k;
  ctx.save();
  ctx.fillStyle = `rgba(159, 224, 168, ${0.26 * fade})`;
  ctx.fillRect(0, 0, w, h);
  if (!still) {
    // Ripples along the line: flattened rings, the way a turn rings the posts on both sides of the mark.
    for (let i = 0; i < 3; i++) {
      const grow = (k * 2.2 - i * 0.18) * Math.max(w, h) * 0.55;
      if (grow <= 8) continue;
      ctx.strokeStyle = `rgba(159, 224, 168, ${0.7 * fade})`;
      ctx.lineWidth = 6 - i * 1.5;
      ctx.beginPath();
      ctx.ellipse(mx, my, grow, grow * 0.35, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    for (let i = 0; i < 36; i++) {
      const angle = i * 2.399963,
        reach = (30 + (i % 6) * 24) * Math.min(1, k * 2.5),
        x = mx + Math.cos(angle) * reach * 1.6,
        y = my + Math.sin(angle) * reach;
      ctx.beginPath();
      ctx.arc(x, y, 3 + (i % 3), 0, Math.PI * 2);
      ctx.fillStyle = i % 3 ? `rgba(220, 244, 255, ${fade})` : `rgba(129, 225, 244, ${fade})`;
      ctx.fill();
    }
  }
  const title = obs('burst-held').replace('{n}', String(leg)),
    pop = still ? 1 : 1 + 0.25 * Math.max(0, 1 - k * 4);
  // The largest type that keeps the words inside 90 % of the line, even at the height of the pop.
  ctx.font = '700 72px ui-sans-serif,system-ui,sans-serif';
  const size = Math.max(16, Math.min(72, (72 * w * 0.9) / (ctx.measureText(title).width * 1.25)));
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.font = `700 ${Math.round(size * pop)}px ui-sans-serif,system-ui,sans-serif`;
  ctx.globalAlpha = Math.min(1, fade * 1.6);
  ctx.lineWidth = 8;
  ctx.strokeStyle = '#06110c';
  ctx.strokeText(title, w / 2, h / 2 - size * 0.35);
  ctx.fillStyle = '#d9ffdf';
  ctx.fillText(title, w / 2, h / 2 - size * 0.35);
  ctx.font = `600 ${Math.round(Math.max(16, size * 0.36))}px ui-sans-serif,system-ui,sans-serif`;
  const sub = obs('burst-bell');
  ctx.lineWidth = 6;
  ctx.strokeText(sub, w / 2, h / 2 + size * 0.6);
  ctx.fillStyle = '#9fe0a8';
  ctx.fillText(sub, w / 2, h / 2 + size * 0.6);
  ctx.restore();
}

/**
 * @typedef {object} Gauge
 * @property {number} charge the cell (C)
 * @property {number} redLine the cell's red line (C)
 * @property {number} remaining signed distance from the turn to the mark (C, the true value)
 * @property {number} span distance from the leg's start to its mark (C)
 * @property {number} vRead the speed as the wobbling needle reads it (C)
 * @property {number} held t the bell has been held ringing (C)
 * @property {number} holdNeed t the bell needs (C, 0 when there is no bell to hold)
 * @property {number} leak charge the wet cell bleeds per t (C, 0 when dry)
 * @property {number} leg legs held so far (C)
 */

/**
 * Where the corner gauge sits on a line `w` wide: the dark disc (radius + 4) and the row of leg pips.
 * @param {number} w line width in CSS px
 */
export const gaugeBox = (w) => ({ x: w - 86, y: 6, w: 80, h: 92 });

/**
 * The corner gauge of a leg in progress, in the line's top-right corner: the outer ring is the cell
 * (with its red line, and a drip when the wet cell leaks), the inner ring how close the turn is to the
 * mark (green inside the catch arm's reach), the centre the speed as the needle reads it (green when slow
 * enough for the arm), a thin ring the bell held ringing, and five pips the legs.
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} w line width in CSS px
 * @param {Gauge} g
 * @returns {{ x: number, y: number, size: number }} where the gauge is drawn
 */
export function drawGauge(ctx, w, g) {
  const size = 72,
    r = size / 2,
    x = w - size - 10,
    y = 10,
    cx = x + r,
    cy = y + r;
  const start = -Math.PI / 2,
    turn = Math.PI * 2,
    cell = Math.max(0, Math.min(1, g.charge / FULL_CELL)),
    red = g.charge < g.redLine;
  ctx.save();
  ctx.fillStyle = '#09131ed9';
  ctx.beginPath();
  ctx.arc(cx, cy, r + 4, 0, turn);
  ctx.fill();
  /** @param {number} radius @param {number} from @param {number} to @param {string} colour @param {number} width */
  const arc = (radius, from, to, colour, width) => {
    ctx.strokeStyle = colour;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, start + from * turn, start + to * turn);
    ctx.stroke();
  };
  arc(r - 3, 0, 1, '#ffffff1a', 6);
  arc(r - 3, 0, cell, red ? '#ff9a7a' : '#81e1f4', 6);
  const line = Math.min(1, g.redLine / FULL_CELL);
  arc(r - 3, line - 0.006, line + 0.006, '#ffb38a', 10);
  if (g.leak > 0) {
    // A drop at the cell ring's end: the wet cell bleeds charge, running or not.
    const a = start + cell * turn;
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * (r + 2), cy + Math.sin(a) * (r + 2), 4, 0, turn);
    ctx.fillStyle = '#ffb38a';
    ctx.fill();
  }
  // Inner ring: 1 when the turn stands on the mark, 0 at the leg's start (or farther).
  const off = Math.abs(g.remaining),
    fit = Math.max(0, 1 - off / Math.max(g.span, PARK_DX * 2)),
    inReach = off < PARK_DX;
  arc(r - 12, 0, 1, '#ffffff14', 5);
  arc(r - 12, 0, fit, inReach ? '#9fe0a8' : '#f4b968', 5);
  if (g.holdNeed > 0) arc(r - 18, 0, Math.min(1, g.held / g.holdNeed), '#f5d19e', 3);
  ctx.fillStyle = Math.abs(g.vRead) < PARK_V ? '#9fe0a8' : '#e6edf2';
  ctx.font = '600 14px ui-monospace,monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(g.vRead.toFixed(2).replace('-', '−'), cx, cy);
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.arc(x + 8 + i * 14, y + size + 12, 4, 0, turn);
    ctx.fillStyle = i < g.leg ? '#9fe0a8' : '#ffffff26';
    ctx.fill();
  }
  ctx.restore();
  return { x, y, size };
}

/**
 * The frame of the line while the motor runs (cyan) or the cell is in the red (amber). Steady with
 * reduced motion, a slow pulse otherwise.
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} w
 * @param {number} h
 * @param {'motor' | 'red' | null} kind
 * @param {number} now seconds of the page clock
 */
export function drawFrame(ctx, w, h, kind, now) {
  if (!kind) return;
  const pulse = reduceMotion() ? 0.7 : 0.55 + 0.3 * Math.sin(now * 6);
  ctx.save();
  ctx.strokeStyle =
    kind === 'motor' ? `rgba(129, 225, 244, ${pulse})` : `rgba(255, 154, 122, ${pulse})`;
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, w - 6, h - 6);
  ctx.restore();
}
