// Collisions and breathers (src/pair_web.c over src/pair.c and the unchanged src/field.c).
// Every number and every drawn curve comes from C through the _pw_ entry points; JavaScript only draws and holds the controls.
// C5 (#82): the words come from the dictionary (web/i18n.mjs); formulas, symbols and the C numbers stay as they are.
import { onLang, say } from './i18n.mjs';

/** @param {string} id */
const $ = (id) => {
  const element = document.getElementById(id);
  if (!element) throw new Error(`missing #${id}`);
  return element;
};
/**
 * @template {HTMLElement} T
 * @param {string} id
 * @param {{ new (): T, name: string }} type
 * @returns {T}
 */
const $as = (id, type) => {
  const element = $(id);
  if (!(element instanceof type)) throw new Error(`#${id} is not a ${type.name}`);
  return element;
};
/** @param {string} selector the buttons that match it */
const buttonsOf = (selector) =>
  [...document.querySelectorAll(selector)].filter(
    (element) => element instanceof HTMLButtonElement,
  );
/** @param {HTMLCanvasElement} canvas */
const context2d = (canvas) => {
  const context = canvas.getContext('2d');
  if (!context) throw new Error('no 2D canvas context');
  return context;
};
const V = {
  time: 0,
  start: 1,
  end: 2,
  energy: 3,
  energyTheory: 4,
  momentum: 5,
  fronts: 6,
  left: 7,
  right: 8,
  shift: 9,
  shiftTheory: 10,
  omega: 11,
  omegaTheory: 12,
  gap: 13,
  rows: 14,
  done: 15,
  mode: 16,
  param: 17,
  speedIn: 18,
  speedOut: 19,
  separation: 20,
  separationTheory: 21,
};
const PRESETS = [
  [0.1, 0.5, 0.9],
  [0.2, 0.5, 0.9],
];
const RANGE = [
  [0.05, 0.95],
  [0.1, 0.95],
];

/** @param {import('./field.mjs').FieldModule} field */
export function initCollide(field) {
  let mode = 0,
    param = 0.5,
    running = false,
    last = 0,
    carry = 0;
  const plot = $as('collide-plot', HTMLCanvasElement),
    map = $as('collide-map', HTMLCanvasElement),
    pctx = context2d(plot),
    mctx = context2d(map);
  /** @returns {CollideState} every value of the lab, read from C by the indices in V */
  const read = () => ({
    time: field._pw_value(V.time),
    start: field._pw_value(V.start),
    end: field._pw_value(V.end),
    energy: field._pw_value(V.energy),
    energyTheory: field._pw_value(V.energyTheory),
    momentum: field._pw_value(V.momentum),
    fronts: field._pw_value(V.fronts),
    left: field._pw_value(V.left),
    right: field._pw_value(V.right),
    shift: field._pw_value(V.shift),
    shiftTheory: field._pw_value(V.shiftTheory),
    omega: field._pw_value(V.omega),
    omegaTheory: field._pw_value(V.omegaTheory),
    gap: field._pw_value(V.gap),
    rows: field._pw_value(V.rows),
    done: field._pw_value(V.done),
    mode: field._pw_value(V.mode),
    param: field._pw_value(V.param),
    speedIn: field._pw_value(V.speedIn),
    speedOut: field._pw_value(V.speedOut),
    separation: field._pw_value(V.separation),
    separationTheory: field._pw_value(V.separationTheory),
  });
  const off = document.createElement('canvas'),
    cols = field._pw_columns(),
    rows = field._pw_rows();
  off.width = cols;
  off.height = rows;
  const octx = context2d(off),
    image = octx.createImageData(cols, rows);

  // Diverging colours: blue below zero, dark at zero, amber above (same map as the terminal's docs/collision.gif).
  /** @param {number} phi */
  function colour(phi) {
    const u = Math.max(-1, Math.min(1, phi / (2 * Math.PI))),
      a = Math.abs(u);
    return u > 0
      ? [20 + 235 * a, 20 + 165 * a, 20 + 40 * a]
      : [20 + 40 * a, 20 + 150 * a, 20 + 235 * a];
  }
  /** @param {HTMLCanvasElement} c */
  function size(c) {
    const w = c.clientWidth,
      h = c.clientHeight,
      dpr = Math.min(devicePixelRatio || 1, 2);
    if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) {
      c.width = Math.round(w * dpr);
      c.height = Math.round(h * dpr);
    }
    context2d(c).setTransform(dpr, 0, 0, dpr, 0, 0);
    return [w, h];
  }
  /**
   * @param {CanvasRenderingContext2D} ctx
   * @param {string} text
   * @param {number} x
   * @param {number} y
   * @param {CanvasTextAlign} [align]
   */
  function label(
    ctx,
    text,
    x,
    y,
    color = '#afc0cc',
    align = /** @type {CanvasTextAlign} */ ('right'),
  ) {
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.fillText(text, x, y);
  }

  function drawPlot() {
    const [w, h] = size(plot);
    if (!w || !h) return;
    pctx.clearRect(0, 0, w, h);
    pctx.font = '14px system-ui';
    pctx.textBaseline = 'middle';
    const n = field._pw_count(),
      ptr = field._pw_samples(),
      s = field.HEAPF64.subarray(ptr / 8, ptr / 8 + n * 3);
    const left = 44,
      right = w - 10,
      top = 14,
      mid = h * 0.56,
      dTop = h * 0.7,
      bottom = h - 26,
      pw = right - left;
    /** @param {number} p */
    const phiY = (p) => top + (1 - (p + 2 * Math.PI) / (4 * Math.PI)) * (mid - top);
    pctx.strokeStyle = '#2b4153';
    pctx.lineWidth = 1;
    /** @param {number} y */
    const hline = (y) => {
      pctx.beginPath();
      pctx.moveTo(left, y);
      pctx.lineTo(right, y);
      pctx.stroke();
    };
    /** @type {[number, string][]} */
    const levels = [
      [2 * Math.PI, '2π'],
      [0, '0'],
      [-2 * Math.PI, '−2π'],
    ];
    for (const [p, t] of levels) {
      hline(phiY(p));
      label(pctx, t, left - 8, phiY(p));
    }
    for (const x of [-30, -15, 0, 15, 30]) {
      const px = left + ((x + 30) / 60) * pw;
      pctx.beginPath();
      pctx.moveTo(px, top);
      pctx.lineTo(px, bottom);
      pctx.stroke();
      label(pctx, String(x), px, bottom + 15, '#afc0cc', 'center');
    }
    let maxD = 2;
    for (let i = 0; i < n; i++) maxD = Math.max(maxD, s[3 * i + 2]);
    maxD = Math.ceil(maxD);
    hline(dTop);
    hline(bottom);
    label(pctx, String(maxD), left - 8, dTop, '#f4b968');
    label(pctx, '0', left - 8, bottom, '#f4b968');
    /**
     * @param {number} k
     * @param {(value: number) => number} yOf
     * @param {string} color
     * @param {number[]} [dash]
     */
    function curve(k, yOf, color, dash = []) {
      pctx.beginPath();
      pctx.setLineDash(dash);
      pctx.strokeStyle = color;
      pctx.lineWidth = 2;
      for (let i = 0; i < n; i++) {
        const px = left + (i / (n - 1)) * pw,
          py = yOf(s[3 * i + k]);
        i ? pctx.lineTo(px, py) : pctx.moveTo(px, py);
      }
      pctx.stroke();
      pctx.setLineDash([]);
    }
    curve(1, phiY, '#a7b5c5', [6, 5]);
    curve(0, phiY, '#81e1f4');
    curve(2, (d) => bottom - (d / maxD) * (bottom - dTop), '#f4b968');
  }

  /** @param {CollideState} state */
  function drawMap(state) {
    const [w, h] = size(map);
    if (!w || !h) return;
    const ptr = field._pw_history(),
      hist = field.HEAPF64.subarray(ptr / 8, ptr / 8 + rows * cols),
      filled = state.rows;
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < cols; c++) {
        const o = 4 * (r * cols + c),
          rgb = r < filled ? colour(hist[r * cols + c]) : [16, 30, 44];
        image.data[o] = rgb[0];
        image.data[o + 1] = rgb[1];
        image.data[o + 2] = rgb[2];
        image.data[o + 3] = 255;
      }
    octx.putImageData(image, 0, 0);
    mctx.clearRect(0, 0, w, h);
    const left = 44,
      right = w - 10,
      top = 10,
      bottom = h - 26;
    mctx.imageSmoothingEnabled = true;
    mctx.drawImage(off, left, top, right - left, bottom - top);
    mctx.font = '14px system-ui';
    mctx.textBaseline = 'middle';
    for (const x of [-30, 0, 30])
      label(
        mctx,
        String(x),
        left + ((x + 30) / 60) * (right - left),
        bottom + 15,
        '#afc0cc',
        'center',
      );
    label(mctx, `t ${state.start.toFixed(0)}`, left - 4, top + 8);
    label(mctx, `${state.end.toFixed(0)}`, left - 4, bottom - 8);
    // Where the solver is now.
    const y = top + ((state.time - state.start) / (state.end - state.start)) * (bottom - top);
    mctx.strokeStyle = '#e6edf2';
    mctx.lineWidth = 1;
    mctx.beginPath();
    mctx.moveTo(left, y);
    mctx.lineTo(right, y);
    mctx.stroke();
  }

  /** @type {(x: number, d: number) => string} */
  const fmt = (x, d) => (Number.isFinite(x) ? x.toFixed(d) : '—');
  function update() {
    const s = read();
    $('c-clock').textContent = `t = ${s.time.toFixed(1)}`;
    $as('c-energy', HTMLOutputElement).value = s.energy.toFixed(3);
    say($('c-energy-theory'), mode === 0 ? 'k-energy-pair' : 'k-energy-breather', {
      e: s.energyTheory.toFixed(3),
    });
    $as('c-momentum', HTMLOutputElement).value =
      Math.abs(s.momentum) < 5e-10 ? '0.000' : s.momentum.toExponential(1);
    $as('c-gap', HTMLOutputElement).value = s.gap.toFixed(3);
    if (mode === 0) {
      say($('c-a-name'), 'k-shift');
      if (s.done) $as('c-a', HTMLOutputElement).value = fmt(s.shift, 4);
      else say($('c-a'), 'k-after');
      say($('c-a-theory'), 'k-shift-theory', { s: s.shiftTheory.toFixed(4) });
    } else {
      say($('c-a-name'), 'k-omega');
      $as('c-a', HTMLOutputElement).value = fmt(s.omega, 4);
      say($('c-a-theory'), 'k-omega-theory', {
        w: s.omegaTheory.toFixed(2),
        g: s.separation.toFixed(2),
        t: s.separationTheory.toFixed(2),
      });
    }
    say($('collide-run'), s.done ? 'k-again' : running ? 'k-pause' : 'k-run');
    window.collideView = { ...s, running, mode, param };
    drawPlot();
    drawMap(s);
  }

  function reset() {
    running = false;
    carry = 0;
    field._pw_reset(mode, param);
    update();
  }
  /** @param {number} p */
  function setParam(p) {
    const [lo, hi] = RANGE[mode];
    param = Math.round(Math.max(lo, Math.min(hi, p)) * 100) / 100;
    $as('collide-param', HTMLInputElement).value = String(param);
    $as('collide-param-label', HTMLOutputElement).value = param.toFixed(2);
    for (const b of buttonsOf('#collide-presets button'))
      b.classList.toggle('active', Number(b.dataset.p) === param);
    reset();
  }
  /** @param {number} m */
  function setMode(m) {
    mode = m;
    for (const b of buttonsOf('[data-collide-mode]'))
      b.classList.toggle('active', Number(b.dataset.collideMode) === m);
    say($('collide-param-name'), m === 0 ? 'k-param-v' : 'k-param-w');
    $as('collide-param', HTMLInputElement).min = String(RANGE[m][0]);
    $as('collide-param', HTMLInputElement).max = String(RANGE[m][1]);
    $('collide-presets').replaceChildren(
      ...PRESETS[m].map((p) => {
        const b = document.createElement('button');
        b.dataset.p = String(p);
        b.textContent = m === 0 ? `${p} c` : `ω ${p}`;
        b.addEventListener('click', () => setParam(p));
        return b;
      }),
    );
    setParam(m === 0 ? 0.5 : 0.5);
  }

  /** @param {number} now */
  function frame(now) {
    const seconds = last ? Math.min((now - last) / 1000, 0.1) : 0;
    last = now;
    const visible = !$('observatory').hidden && !document.hidden;
    if (running && visible) {
      const s = read(),
        total = (s.end - s.start) / 0.05;
      carry += seconds * Math.max(60, total / 10); // a whole run takes about ten seconds
      const steps = Math.min(4000, Math.floor(carry));
      if (steps) {
        field._pw_step(steps);
        carry -= steps;
      }
      if (field._pw_value(V.done)) running = false;
      update();
    }
    requestAnimationFrame(frame);
  }

  for (const b of buttonsOf('[data-collide-mode]'))
    b.addEventListener('click', () => setMode(Number(b.dataset.collideMode)));
  $('collide-param').addEventListener('input', () =>
    setParam(Number($as('collide-param', HTMLInputElement).value)),
  );
  $('collide-run').addEventListener('click', () => {
    if (field._pw_value(V.done)) {
      reset();
      running = true;
    } else running = !running;
    update();
  });
  $('collide-reset').addEventListener('click', reset);
  addEventListener('resize', update);
  window.addEventListener('blur', () => {
    running = false;
  });
  setMode(0);
  // The words follow the language switch; the run, the curves and the numbers stay the same.
  onLang(() => {
    say($('collide-param-name'), mode === 0 ? 'k-param-v' : 'k-param-w');
    update();
  });
  requestAnimationFrame(frame);
  return {
    update,
    pause: () => {
      running = false;
      update();
    },
  };
}
