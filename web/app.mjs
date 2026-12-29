import { BgmPlayer, cue } from './bgm.mjs';
import { BURST_SECONDS, drawBurst, drawFrame, drawGauge, gaugeBox } from './celebrate.mjs';
import { createCoach } from './coach.mjs';
import { initCollide } from './collide.mjs';
import createField from './field.mjs';
import { icons, text } from './help_text.mjs';
import { startHowTo } from './howto.mjs';
import { fallback, getLang, obs, onLang, say, setLang, startLang } from './i18n.mjs';
import {
  buttonLabel,
  completionPercent,
  ITEMS,
  loadRecords,
  mountRecordsModal,
  observeCollide,
  observeFree,
  observeLine,
  saveRecords,
  TITLE_STAGE_COUNT,
  titleStage,
  titleStageAsset,
} from './records.mjs';
import { CALLS_JA, SCENES_JA, SPEAKERS_JA } from './story-ja.mjs';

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
/**
 * @param {EventTarget | null} target
 * @param {string} selector
 */
const targetMatches = (target, selector) => target instanceof Element && target.matches(selector);
/** @param {string} selector the element whose rendered height is wanted */
const offsetHeightOf = (selector) => {
  const element = document.querySelector(selector);
  if (!(element instanceof HTMLElement)) throw new Error(`missing ${selector}`);
  return element.offsetHeight;
};
/** The loaded C engine; the controls stay disabled until it is. */
function core() {
  if (!field) throw new Error('the C engine is not loaded');
  return field;
}
/** @param {HTMLCanvasElement} canvas */
const context2d = (canvas) => {
  const context = canvas.getContext('2d');
  if (!context) throw new Error('no 2D canvas context');
  return context;
};
/** @type {Set<string>} */
const keys = new Set();
/** @type {Map<number, string>} */
const pointers = new Map();
/** @type {ReturnType<typeof initCollide> | null} */
let collide = null;
/** @type {import('./field.mjs').FieldModule | null} */
let field = null;
let paused = true,
  started = false,
  artLoaded = false,
  initialSpeed = 0,
  force = 0,
  mode = 'entry';
let lastFrame = 0,
  accumulator = 0;
// The first-time walk-throughs (web/coach.mjs, docs/tutorial.md): one card in free observation, one on the
// night. A step counts what you did since the lesson began; the coach never presses anything.
const freeCoach = createCoach('free-coach'),
  nightCoach = createCoach('coach'),
  collideCoach = createCoach('collide-coach');
const freeDid = { preset: false, pause: false, reset: false, right: false, left: false };
const nightDid = { down: false, coast: false, brake: false };
const collideDid = { run: false, preset: false, breather: false, breatherRun: false };
const FREE_STEPS = [
  { target: '[data-speed="0.6"]', key: 'co-free-preset', done: () => freeDid.preset },
  { target: '#pause', key: 'co-free-pause', done: () => freeDid.pause },
  { target: '#reset', key: 'co-free-reset', done: () => freeDid.reset },
  { target: '#right', key: 'co-free-right', done: () => freeDid.right },
  { target: '#left', key: 'co-free-left', done: () => freeDid.left },
];
const NIGHT_STEPS = [
  { target: '[data-motor=down]', key: 'co-night-down', done: () => nightDid.down },
  { target: '[data-motor=down]', key: 'co-night-coast', done: () => nightDid.coast },
  { target: '[data-motor=up]', key: 'co-night-brake', done: () => nightDid.brake },
  { target: '#line-plot', key: 'co-night-park', done: () => Boolean(ls && ls.leg >= 1) },
];
// B4 (#76): the collisions panel, read from window.collideView (the C values of src/pair_web.c).
const COLLIDE_STEPS = [
  { target: '#collide-run', key: 'co-k-run', done: () => collideDid.run },
  { target: '#collide-presets', key: 'co-k-preset', done: () => collideDid.preset },
  { target: '[data-collide-mode="1"]', key: 'co-k-breather', done: () => collideDid.breather },
  { target: '#c-gap', key: 'co-k-gap', done: () => collideDid.breatherRun },
];
/** Scene hints already shown in this tab: closing the first scene, the first choice (#75). */
const sceneHints = new Set();
$('free-coach-skip').addEventListener('click', () => freeCoach.skip());
$('coach-skip').addEventListener('click', () => nightCoach.skip());
$('collide-coach-skip').addEventListener('click', () => collideCoach.skip());
// B5 (#77): the how-to-play page lists every walk-through; "Practise again" only forgets it was read.
const howto = startHowTo([
  ['free', freeCoach, FREE_STEPS.map((s) => s.key)],
  ['night', nightCoach, NIGHT_STEPS.map((s) => s.key)],
  ['collide', collideCoach, COLLIDE_STEPS.map((s) => s.key)],
]);
const canvas = $as('field-plot', HTMLCanvasElement),
  ctx = context2d(canvas);
const pi = Math.PI;
const recordsState = loadRecords();
let activeTitleStage = titleStage(recordsState);
let activeArtSrc = titleStageAsset(activeTitleStage);
/** @type {HTMLDivElement} */
const welcomeArt = $as('welcome-art', HTMLDivElement);
const welcomeEl = $('welcome');
welcomeEl.style.setProperty('--title-art', `url("${activeArtSrc}")`);

/**
 * Loads one title stage image lazily (only the active stage is fetched).
 * @param {number} stage
 * @param {boolean} animate
 * @returns {Promise<void>}
 */
function applyTitleStage(stage, animate) {
  const clamped = Math.max(0, Math.min(TITLE_STAGE_COUNT - 1, Math.floor(stage)));
  const src = titleStageAsset(clamped);
  const img = new Image();
  img.src = new URL(src, import.meta.url).href;
  return img
    .decode()
    .then(() => {
      artLoaded = true;
      $('art-warning').hidden = true;
      activeTitleStage = clamped;
      activeArtSrc = src;
      if (!animate || matchMedia('(prefers-reduced-motion: reduce)').matches) {
        welcomeArt.classList.remove('fade-in');
        welcomeEl.style.setProperty('--title-art', `url("${src}")`);
      } else {
        welcomeEl.style.setProperty('--title-art-next', `url("${src}")`);
        welcomeArt.classList.remove('fade-in');
        void welcomeArt.offsetWidth;
        welcomeArt.classList.add('fade-in');
        setTimeout(() => {
          welcomeEl.style.setProperty('--title-art', `url("${src}")`);
          welcomeArt.classList.remove('fade-in');
        }, 1450);
      }
      syncRecordsView();
    })
    .catch(() => {
      if (clamped === activeTitleStage) {
        artLoaded = false;
        $('art-warning').hidden = false;
      }
      syncRecordsView();
    });
}
void applyTitleStage(activeTitleStage, false);

function syncRecordsButtons() {
  const label = buttonLabel(recordsState, getLang());
  const fresh = recordsState.unseen.size > 0;
  for (const btn of buttonsOf('.records-open')) {
    btn.textContent = label;
    btn.classList.toggle('fresh', fresh);
  }
}

/** @type {(() => void)[]} */
let recordsResume = [];
const recordsModal = mountRecordsModal({
  state: recordsState,
  getLang,
  onPause: (on) => {
    if (!on) {
      for (const go of recordsResume) go();
      recordsResume = [];
      return;
    }
    if (mode === 'line' && !linePaused) {
      linePause(true);
      recordsResume.push(() => linePause(false));
    }
    if (mode === 'free' && !paused) {
      setPaused(true);
      recordsResume.push(() => setPaused(false));
    }
    if (window.collideView?.running && collide) {
      collide.pause();
      recordsResume.push(() => $('collide-run').click());
    }
  },
  onViewed: () => {
    syncRecordsButtons();
    syncRecordsView();
  },
});

function syncRecordsView() {
  window.recordsView = {
    percent: completionPercent(recordsState),
    unlocked: recordsState.unlocked.size,
    total: ITEMS.length,
    stage: activeTitleStage,
    stageCount: TITLE_STAGE_COUNT,
    artSrc: activeArtSrc,
    open: () => recordsModal.open(),
    close: () => recordsModal.close(),
    previewStage: (stage) => applyTitleStage(stage, false),
  };
}

/** @param {boolean} changed */
function afterRecordChange(changed) {
  if (!changed) return;
  saveRecords(recordsState);
  syncRecordsButtons();
  const nextStage = titleStage(recordsState);
  if (nextStage > activeTitleStage) {
    void applyTitleStage(nextStage, true);
  }
  syncRecordsView();
}

for (const btn of buttonsOf('.records-open')) {
  btn.addEventListener('click', () => recordsModal.open());
}
syncRecordsButtons();
syncRecordsView();

function clearInput() {
  keys.clear();
  pointers.clear();
  force = 0;
  $('left').classList.remove('active');
  $('right').classList.remove('active');
}
/** @param {boolean} value */
function setPaused(value) {
  paused = value;
  clearInput();
  accumulator = 0;
  update();
}
function reset() {
  clearInput();
  accumulator = 0;
  core()._fr_reset(initialSpeed);
  paused = true;
  update();
}
function start() {
  started = true;
  mode = 'free';
  // A practised lesson starts again from nothing done (the latches only count what happens in the lesson).
  if (!freeCoach.wasRead('free'))
    Object.assign(freeDid, {
      preset: false,
      pause: false,
      reset: false,
      right: false,
      left: false,
    });
  freeCoach.teach('free', FREE_STEPS);
  $('line').hidden = true;
  $('observatory').hidden = false;
  reset();
  $('pause').focus({ preventScroll: true });
  if (collide) collide.update();
}
/** @param {number} speed */
function selectSpeed(speed) {
  initialSpeed = speed;
  $as('speed', HTMLInputElement).value = String(speed);
  $as('speed-label', HTMLOutputElement).value = `${speed.toFixed(2)} c`;
  reset();
}
function plot() {
  const width = canvas.clientWidth,
    height = canvas.clientHeight;
  if (!width || !height) return;
  const dpr = Math.min(devicePixelRatio || 1, 2);
  if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, width, height);
  const field = core();
  const count = field._fr_count(),
    ptr = field._fr_samples();
  const samples = field.HEAPF64.subarray(ptr / 8, ptr / 8 + count * 2);
  const left = 39,
    right = width - 12,
    plotWidth = right - left;
  const top = 20,
    profileBottom = height * 0.56,
    densityTop = height * 0.68,
    bottom = height - 25;
  ctx.font = '14px system-ui';
  ctx.textBaseline = 'middle';
  /**
   * @param {string} text
   * @param {number} x
   * @param {number} y
   * @param {CanvasTextAlign} [align]
   */
  function label(text, x, y, color = '#afc0cc', align = /** @type {CanvasTextAlign} */ ('right')) {
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.fillText(text, x, y);
  }
  /** @param {number} y */
  function line(y) {
    ctx.beginPath();
    ctx.moveTo(left, y);
    ctx.lineTo(right, y);
    ctx.stroke();
  }
  ctx.strokeStyle = '#2b4153';
  ctx.lineWidth = 1;
  /** @type {[number, string][]} */
  const levels = [
    [0, '2π'],
    [0.5, 'π'],
    [1, '0'],
  ];
  for (const [f, t] of levels) {
    const y = top + f * (profileBottom - top);
    line(y);
    label(t, left - 10, y);
  }
  for (const x of [-12, -6, 0, 6, 12]) {
    const px = left + ((x + 12) / 24) * plotWidth;
    ctx.beginPath();
    ctx.moveTo(px, top);
    ctx.lineTo(px, bottom);
    ctx.stroke();
    label(String(x), px, bottom + 15, '#afc0cc', 'center');
  }
  let maxDensity = 4;
  for (let i = 0; i < count; i++) maxDensity = Math.max(maxDensity, samples[2 * i + 1]);
  maxDensity = Math.ceil(maxDensity / 2) * 2;
  line(bottom);
  line(densityTop);
  label('ρ', left, densityTop - 12, '#f4b968', 'left');
  label(String(maxDensity), left - 10, densityTop, '#f4b968');
  label('0', left - 10, bottom, '#f4b968');
  /**
   * @param {(i: number) => number} value
   * @param {(value: number) => number} yOf
   * @param {string} color
   * @param {number[]} [dash]
   */
  function curve(value, yOf, color, dash = []) {
    ctx.beginPath();
    ctx.setLineDash(dash);
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    for (let i = 0; i < count; i++) {
      const px = left + (i / (count - 1)) * plotWidth,
        py = yOf(value(i));
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.setLineDash([]);
  }
  /** @param {number} value */
  const phiY = (value) => profileBottom - (value / (2 * pi)) * (profileBottom - top);
  curve((i) => 4 * Math.atan(Math.exp(-12 + (24 * i) / (count - 1))), phiY, '#a7b5c5', [5, 5]);
  curve((i) => samples[2 * i], phiY, '#81e1f4');
  curve(
    (i) => samples[2 * i + 1],
    (value) => bottom - (value / maxDensity) * (bottom - densityTop),
    '#f4b968',
  );
}
function update() {
  if (!field) return;
  const stopped = !!field._fr_stopped();
  if (stopped) {
    paused = true;
    clearInput();
  }
  const state = {
    time: field._fr_time(),
    position: field._fr_position(),
    velocity: field._fr_velocity(),
    energy: field._fr_energy(),
    width: field._fr_width(),
  };
  $as('time', HTMLOutputElement).value = state.time.toFixed(2);
  $as('velocity', HTMLOutputElement).value = state.velocity.toFixed(3);
  $as('energy', HTMLOutputElement).value = state.energy.toFixed(3);
  $as('width', HTMLOutputElement).value = state.width.toFixed(3);
  $as('position-label', HTMLOutputElement).value = `x = ${state.position.toFixed(2)}`;
  $('position-marker').style.left = `${50 + (state.position / 150) * 100}%`;
  // C1 (#78): the words come from the dictionary; ε and every number stay the C values.
  say($('force-label'), force ? (force > 0 ? 'o-push-r' : 'o-push-l') : 'o-coast', {
    e: (-0.05 * force).toFixed(2),
  });
  say($('state-label'), stopped ? 'o-complete' : paused ? 'o-paused' : 'o-observing');
  say($('pause'), paused ? 'o-resume' : 'o-pause');
  $as('pause', HTMLButtonElement).disabled = stopped;
  $as('left', HTMLButtonElement).disabled = stopped;
  $as('right', HTMLButtonElement).disabled = stopped;
  $('limit-note').hidden = !stopped;
  document.body.classList.toggle('running', started && !paused);
  for (const button of buttonsOf('[data-speed]'))
    button.classList.toggle('active', Number(button.dataset.speed) === initialSpeed);
  window.fieldView = {
    ...state,
    paused,
    started,
    stopped,
    initialSpeed,
    force,
    artLoaded,
    held: [...keys, ...pointers.values()],
    coach: freeCoach.view(),
  };
  if (started && mode === 'free') {
    afterRecordChange(
      observeFree(recordsState, {
        velocity: state.velocity,
        width: state.width,
        time: state.time,
      }),
    );
    plot();
  }
}
function direction() {
  const held = new Set([...keys, ...pointers.values()]);
  return Number(held.has('right')) - Number(held.has('left'));
}
/** @param {number} now */
function frame(now) {
  const seconds = lastFrame ? Math.min((now - lastFrame) / 1000, 0.1) : 0;
  lastFrame = now;
  if (mode === 'line' || mode === 'entry') lineFrame(seconds);
  if (field && mode === 'free' && started && !paused && !document.hidden) {
    // 5 simulation units per real second. Fixed 0.05 steps, independent of fps.
    accumulator += seconds * 5;
    const steps = Math.min(Math.floor(accumulator / 0.05), 10);
    force = direction();
    if (force > 0) freeDid.right = true;
    if (force < 0) freeDid.left = true;
    if (steps) {
      field._fr_step(force, steps);
      accumulator -= steps * 0.05;
    }
  }
  update();
  freeCoach.tick(now, mode !== 'free');
  const k = window.collideView;
  if (k && mode === 'free') {
    if (k.running) collideDid.run = true;
    if (k.mode === 0 && k.param !== 0.5) collideDid.preset = true;
    if (k.mode === 1) collideDid.breather = true;
    if (k.mode === 1 && k.running) collideDid.breatherRun = true;
    afterRecordChange(observeCollide(recordsState, { mode: k.mode, time: k.time, start: k.start }));
  }
  collideCoach.tick(now, mode !== 'free');
  window.coachViews = {
    free: freeCoach.view(),
    night: nightCoach.view(),
    collide: collideCoach.view(),
  };
  nightCoach.tick(now, mode !== 'line' || !ls || ls.scene >= 0 || Boolean(lineDone()));
  musicFrame();
  requestAnimationFrame(frame);
}
for (const name of ['left', 'right']) {
  const button = $as(name, HTMLButtonElement);
  button.addEventListener('pointerdown', (e) => {
    if (!started || !field || field._fr_stopped() || e.button !== 0) return;
    e.preventDefault();
    button.setPointerCapture(e.pointerId);
    if (paused) setPaused(false);
    pointers.set(e.pointerId, name);
    button.classList.add('active');
  });
  for (const event of ['pointerup', 'pointercancel', 'lostpointercapture'])
    button.addEventListener(event, (e) => {
      if (e instanceof PointerEvent) pointers.delete(e.pointerId);
      button.classList.toggle('active', [...pointers.values()].includes(name));
    });
}
document.addEventListener('keydown', (e) => {
  if (mode === 'line') {
    lineKey(e, true);
    return;
  }
  if (!field || !started || mode !== 'free' || targetMatches(e.target, 'input,select,textarea'))
    return;
  const key = e.key.toLowerCase();
  if (['a', 'd', 'arrowleft', 'arrowright'].includes(key)) {
    e.preventDefault();
    if (field._fr_stopped()) return;
    if (paused) setPaused(false);
    keys.add(key === 'a' || key === 'arrowleft' ? 'left' : 'right');
  } else if (!e.repeat && key === ' ' && !targetMatches(e.target, 'button,a')) {
    e.preventDefault();
    if (!field._fr_stopped()) setPaused(!paused);
  } else if (!e.repeat && key === 'r') reset();
});
document.addEventListener('keyup', (e) => {
  if (mode === 'line') {
    lineKey(e, false);
    return;
  }
  const key = e.key.toLowerCase();
  if (key === 'a' || key === 'arrowleft') keys.delete('left');
  if (key === 'd' || key === 'arrowright') keys.delete('right');
});
window.addEventListener('blur', () => {
  if (field && mode === 'free') setPaused(true);
  if (mode === 'line') linePause(true);
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden && field && mode === 'free') setPaused(true);
  if (document.hidden && mode === 'line') linePause(true);
});
$('start').addEventListener('click', start);
$('collide-open').addEventListener('click', () => {
  start();
  // Opened for the collisions: their own walk-through, not the free observation's.
  freeCoach.leave();
  if (!collideCoach.wasRead('collide'))
    Object.assign(collideDid, { run: false, preset: false, breather: false, breatherRun: false });
  collideCoach.teach('collide', COLLIDE_STEPS);
  $('collide').scrollIntoView({ block: 'start' });
  $('collide-run').focus({ preventScroll: true });
});
$('line-start').addEventListener('click', () => lineStart());
$('pause').addEventListener('click', () => {
  freeDid.pause = true;
  setPaused(!paused);
});
$('reset').addEventListener('click', () => {
  freeDid.reset = true;
  reset();
});
$('speed').addEventListener('input', () =>
  selectSpeed(Number($as('speed', HTMLInputElement).value)),
);
for (const button of buttonsOf('[data-speed]'))
  button.addEventListener('click', () => {
    freeDid.preset = freeDid.preset || Number(button.dataset.speed) > 0;
    selectSpeed(Number(button.dataset.speed));
  });
// ------------------------------------------------------------------ The Flood Line (src/line.c)
// Every number of the night comes from C through _lw_value; only the words and the drawing live here.
const lineCanvas = $as('line-plot', HTMLCanvasElement),
  lctx = context2d(lineCanvas);
/** @type {Set<string>} */
const lineHeld = new Set();
/** @type {Map<number, string>} */
const linePointers = new Map();
/** @type {HeavyEntry[]} */
const heavyLog = [];
/** @type {LineState | null} */
let ls = null;
let linePaused = true,
  lineAcc = 0,
  shownScene = -2;
// The success layer (web/celebrate.mjs): when the mark-held burst started, for which leg, and whether the
// banner was up on the frame before (the burst starts once, when the banner first shows over the line).
let burstAt = -BURST_SECONDS,
  burstLeg = 0,
  bannerSeen = false;
/** @type {{ x: number, y: number, w: number, h: number } | null} where the corner gauge was last drawn */
let gaugeAt = null;
// ?rate=2..4 runs the night faster (for the local smoke check); the solver steps are the same.
const lineRate = Math.max(
  1,
  Math.min(4, Math.floor(Number(new URLSearchParams(location.search).get('rate')) || 1)),
);
/** @returns {LineState} every value of the night by name; the index is the enum LineValue order of src/line.h */
const lineRead = () => {
  const field = core();
  return {
    x: field._lw_value(0),
    v: field._lw_value(1),
    vRead: field._lw_value(2),
    time: field._lw_value(3),
    charge: field._lw_value(4),
    red: field._lw_value(5),
    leg: field._lw_value(6),
    scene: field._lw_value(7),
    banner: field._lw_value(8),
    fails: field._lw_value(9),
    from: field._lw_value(10),
    target: field._lw_value(11),
    remaining: field._lw_value(12),
    route: field._lw_value(13),
    ford: field._lw_value(14),
    count: field._lw_value(15),
    wobble: field._lw_value(16),
    ending: field._lw_value(17),
    loud: field._lw_value(18),
    heavy: field._lw_value(19),
    command: field._lw_value(20),
    redLine: field._lw_value(21),
    held: field._lw_value(22),
    holdNeed: field._lw_value(23),
    leak: field._lw_value(24),
    drift: field._lw_value(25),
    cue: field._lw_value(26),
    parked: field._lw_value(27),
    energy: field._lw_value(28),
    width: field._lw_value(29),
    stopDistance: field._lw_value(30),
    motor: field._lw_value(31),
    coastV: field._lw_value(32),
  };
};
const lineDone = () => ls && ls.leg >= 5;

// Scenes open where the C night says (src/line.c); index = LS_* in src/line.h.
/**
 * @typedef {object} Scene
 * @property {string} id
 * @property {string} title
 * @property {string[][]} [lines]
 * @property {string[][]} [fordLines]
 * @property {string[][]} [endings]
 * @property {string[]} options
 * @property {boolean} [heavy]
 * @property {string} [note]
 */
/**
 * The words of scene `s` in the page's language: the English original, or the Japanese of web/story-ja.mjs in
 * the same shape (C3 #80). What the scene changes is the C night's, so only the words differ.
 * @param {Scene} s
 */
function sceneWords(s) {
  return getLang() === 'ja' ? { ...s, ...SCENES_JA[s.id] } : s;
}
/** @param {string} who */
const speaker = (who) => (getLang() === 'ja' ? (SPEAKERS_JA[who] ?? who) : who);
/** @type {Scene[]} */
const SCENES = [
  {
    id: 'hut',
    title: 'The relay hut, ten at night',
    lines: [
      ['Ada', "Dam's talking. Hear it? That groan is the spillway gate."],
      [
        'Ada',
        "I've wound your cell past the red line. That's the last of the hut's charge, so don't waste it on me.",
      ],
      [
        'Ada',
        "One push to send a turn. One push to stop it. A third push is charge you haven't got.",
      ],
      [
        'Kit',
        "I'm on the catch arm at the weir, I've got my hand right on it, and if your turn comes in too fast I'll shout. You'll hear me. Everybody always hears me.",
      ],
    ],
    note: 'Hold → (Down the valley) to run the motor that way and ← to run it back. The motor takes a breath to spin up and to spin down. Bring the turn to the weir mark and let it stand still: the catch arm takes it and rings the bell.',
    options: ['Send the first turn'],
  },
  {
    id: 'stones',
    title: 'Two bells',
    lines: [
      [
        'Kit',
        "Weir bell rang! I heard it from here. The river's at the second stone, Ada. The second stone, and it hasn't stopped raining since six.",
      ],
      [
        'Kit',
        'The low road is full of carts. And the late bus brings the choir home over the ford at one. Mr Hale drives it, and he always takes the ford.',
      ],
      [
        'Ada',
        "The mill bell is a short run. The church bell is a long one, but the sexton has a crank. Ring his and he'll wind charge back to you.",
      ],
      ['Ada', "Pick one. The river won't wait for me to finish."],
    ],
    options: [
      'Ring the mill bell (short span)',
      'Ring the church bell (long span, the sexton cranks back)',
    ],
  },
  {
    id: 'bell',
    title: 'The bell',
    lines: [
      [
        'Kit',
        "It's ringing! They heard it, the carts are turning, the whole low road is turning up the hill past the quarry, I can see them going—",
      ],
      [
        'Kit',
        "I'm taking the cell out of my board. It's going in the line. Don't argue, Ada. I know you're going to argue.",
      ],
      ['Ada', "I wasn't going to argue."],
    ],
    note: "Kit's board cell goes into yours. With it, your cell is less likely to run dry once the night turns wet.",
    options: ["Take Kit's cell"],
  },
  {
    id: 'spill',
    title: 'The spillway',
    heavy: true,
    lines: [
      ['Ada', 'Stop talking, both of you. Listen.'],
      ['', 'Under the rain there is a new sound, wide and steady, like a road full of lorries.'],
      ['Ada', "The spillway's gone over."],
      ['Kit', 'They said it would hold till May. They stood on the bridge and said May!'],
      ['Ada', "Being right won't lower it, Kit."],
      [
        'Ada',
        "When the water reaches your door, your cell will bleed and the speed needle will shake. Get the next turn up to the gorge while you're still dry.",
      ],
    ],
    options: ['Send it back up to the gorge'],
  },
  {
    id: 'ford',
    title: 'One o’clock',
    heavy: true,
    lines: [
      [
        'Kit',
        "The late bus isn't back. Ada, it isn't back. Mr Hale always takes the ford, I told you he always takes it—",
      ],
      [
        'Ada',
        'The ford bell’s post is under the water line. A turn can reach it, but it has to sit on the arm until the bell has rung, and that arm is low in the water.',
      ],
      [
        'Ada',
        'Or ring the hill siren. Dry posts. The whole town hears it, and the line is still ours afterwards.',
      ],
      ['Kit', 'There are twenty-two kids on that bus.'],
      ['Ada', 'I can count, Kit.'],
    ],
    note: 'The ferry house connects its dry cell to the ford branch: it bypasses your leaking cell. The bell is farther away, and you must hold it ringing. The hill siren is a shorter run on your wet cell.',
    options: [
      'Send it down to the ford bell (past the water line, then hold it while the bell rings)',
      'Ring the hill siren (dry posts, the town hears it)',
    ],
  },
  {
    id: 'cut',
    title: 'The lower posts',
    heavy: true,
    lines: [
      [
        'Kit',
        "The siren's going, the whole hill can hear it. I can't see the ford road from here, I can't see anything past the— the posts. The posts below me are going over one after another, the arm's tipping, I can't—",
      ],
      ['', 'The line goes slack below the weir. The voice wire hums. Nobody shouts the brake.'],
      ['Ada', 'Bring the last one up to my arm. When it rings, I’ll come down.'],
      ['You', 'One push to send it. One push to stop it.'],
    ],
    fordLines: [
      [
        'Kit',
        "It's ringing under the water, Ada, I can hear it, it sounds like— the posts. The posts below me are going over one after another, the arm's tipping, I can't—",
      ],
      ['', 'The line goes slack below the weir. The voice wire hums. Nobody shouts the brake.'],
      ['Ada', 'Bring the last one up to my arm. When it rings, I’ll come down.'],
      ['You', 'One push to send it. One push to stop it.'],
    ],
    note: "Nobody reads the turn at the far end now: the speed needle shakes. Ada's old arm at the dam road jams under a fast turn, and a dry cell has no crank any more: the turn coasts off and Ada winds a fresh one at your last mark.",
    options: ['Carry the last turn up to the dam road'],
  },
  {
    id: 'dawn',
    title: 'First light',
    endings: [
      [
        'First light. The late bus is parked on the hill road with twenty-two coats drying over its seats.',
        'Mr Hale says he heard a bell where no bell should be, out in the brown water, and turned round at the ford.',
        'Ada comes down the dam road at five with her crank on her back.',
        'The ford bell went under with the lower posts. Kit sits on the bus step and asks who is going to cast another.',
      ],
      [
        'First light. The town spent the night on the hill, and the siren is still going because nobody has thought to stop it.',
        'The bus comes in at noon by the quarry road. Mr Hale waited all night in the chapel at the ford for a bell that never rang; the choir slept in the pews.',
        'Ada comes down the dam road at five with her crank on her back.',
        "Kit walks down the hill to meet the bus and doesn't say anything for a long time.",
      ],
    ],
    options: ['Start the night again'],
  },
];
/**
 * The scenes whose Japanese does not match the English one to one (C3 #80): a missing title, a different number
 * of lines, ford lines, endings, answers or notes, a different speaker, or an empty line. Empty when all is translated.
 * @type {string[]}
 */
const UNTRANSLATED = SCENES.flatMap((s) => {
  const j = SCENES_JA[s.id];
  if (!j) return [`${s.id}: no Japanese`];
  /** @type {string[]} */
  const gaps = [];
  if (!j.title) gaps.push(`${s.id}: title`);
  for (const part of /** @type {const} */ (['lines', 'fordLines'])) {
    const en = s[part] ?? [],
      jp = j[part] ?? [];
    if (en.length !== jp.length) gaps.push(`${s.id}: ${part} ${jp.length}/${en.length}`);
    en.forEach(([who], i) => {
      if (jp[i]?.[0] !== who || !jp[i]?.[1]) gaps.push(`${s.id}: ${part}[${i}]`);
    });
  }
  const ends = s.endings ?? [];
  if (ends.length !== (j.endings ?? []).length) gaps.push(`${s.id}: endings`);
  ends.forEach((e, i) => {
    if (e.length !== j.endings?.[i]?.length) gaps.push(`${s.id}: endings[${i}]`);
  });
  if (s.options.length !== j.options.length) gaps.push(`${s.id}: options`);
  if (Boolean(s.note) !== Boolean(j.note)) gaps.push(`${s.id}: note`);
  return gaps;
});
// C2 (#79): the legs and the marks are dictionary keys (web/i18n.mjs); the positions are the C marks.
const LEG_NAMES = ['leg-1', 'leg-2', 'leg-3', 'leg-4', 'leg-5'];
/** @type {[number, string][]} */
const MARKS = [
  [18, 'mark-weir'],
  [30, 'mark-mill'],
  [42, 'mark-church'],
  [20, 'mark-gorge'],
  [32, 'mark-siren'],
  [49, 'mark-ford'],
  [-10, 'mark-dam'],
];
/** @param {number} x the dictionary key of the mark at x */
function markName(x) {
  const m = MARKS.find(([p]) => Math.abs(p - x) < 0.01);
  return m ? m[1] : 'mark-any';
}

function lineStart() {
  mode = 'line';
  if (!nightCoach.wasRead('night'))
    Object.assign(nightDid, { down: false, coast: false, brake: false });
  nightCoach.teach('night', NIGHT_STEPS);
  $('welcome').hidden = true;
  $('observatory').hidden = true;
  $('line').hidden = false;
  lineReset(false);
  if (innerHeight < 560) $('line').scrollIntoView({ block: 'start' });
}
/** @param {boolean} run */
function lineReset(run) {
  core()._lw_reset();
  ls = lineRead();
  shownScene = -2;
  heavyLog.length = 0;
  burstAt = -BURST_SECONDS;
  bannerSeen = false;
  lineHeld.clear();
  linePointers.clear();
  lineAcc = 0;
  linePause(!run);
  showScene();
  lineUpdate();
  lineDraw();
}
/** @param {boolean} value */
function linePause(value) {
  linePaused = value;
  lineAcc = 0;
  lineHeld.clear();
  linePointers.clear();
  reflectMotor();
  say($('line-pause'), lineDone() ? 'l-over' : linePaused ? 'l-resume' : 'l-pause');
  $as('line-pause', HTMLButtonElement).disabled = Boolean(lineDone());
}
const motorWanted = () => {
  const held = new Set([...lineHeld, ...linePointers.values()]);
  return held.has('down') && !held.has('up') ? 1 : held.has('up') && !held.has('down') ? 2 : 0;
};
function reflectMotor() {
  const held = new Set([...lineHeld, ...linePointers.values()]);
  for (const b of buttonsOf('[data-motor]'))
    b.setAttribute('aria-pressed', String(held.has(b.dataset.motor ?? '')));
}
/** @param {boolean} [redraw] draw the open scene again in the new language (nothing is logged twice) */
function showScene(redraw = false) {
  const box = $('scene'),
    index = ls && mode === 'line' ? ls.scene : -1;
  if (index === shownScene && !redraw) return;
  const fresh = index !== shownScene;
  shownScene = index;
  if (index < 0 || !ls) {
    box.hidden = true;
    return;
  }
  const original = SCENES[index],
    s = sceneWords(original);
  lineHeld.clear();
  linePointers.clear();
  reflectMotor();
  box.hidden = false;
  box.className = s.heavy ? 'heavy' : s.endings ? 'ending' : '';
  box.dataset.scene = s.id;
  if (s.heavy && fresh)
    heavyLog.push({
      id: s.id,
      banner: ls.banner,
      loud: ls.loud,
      bannerShown: !$('line-banner').hidden,
    });
  $('scene-title').textContent = s.title;
  // C3 (#80): the scene names its own language (the rest of the night is still marked by #line until C4).
  fallback(box, false);
  document.getElementById('scene-result')?.remove();
  const result = legResult(s);
  if (result) $('scene-title').after(result);
  const text = $('scene-text');
  text.replaceChildren();
  const lines = s.endings
    ? s.endings[ls.ending === 0 ? 0 : 1].map((line) => ['', line])
    : s.fordLines && ls.ford === 0
      ? s.fordLines
      : (s.lines ?? []);
  for (const [who, words] of lines) {
    const p = document.createElement('p');
    if (who) {
      const b = document.createElement('b');
      b.textContent = speaker(who);
      p.append(b, ' ');
    } else p.className = 'narration';
    p.append(words);
    text.append(p);
  }
  if (s.note) {
    const p = document.createElement('p');
    p.className = 'note';
    p.textContent = s.note;
    text.append(p);
  }
  const hint = !sceneHints.has('close')
    ? 'close'
    : s.options.length > 1 && !sceneHints.has('choice')
      ? 'choice'
      : '';
  if (hint) {
    sceneHints.add(hint);
    const p = document.createElement('p');
    p.className = 'scene-hint';
    p.lang = getLang();
    p.textContent = obs(`tell-${hint}`);
    text.append(p);
  }
  const options = $('scene-options');
  options.replaceChildren();
  s.options.forEach((label, option) => {
    const button = document.createElement('button');
    button.textContent = label;
    if (!option) button.className = 'primary';
    button.onclick = () => lineAnswer(option);
    options.append(button);
  });
  $('line-banner').hidden = true;
  box.scrollTop = 0;
  const first = options.firstElementChild;
  if (first instanceof HTMLElement) first.focus({ preventScroll: true });
}
/** The scenes that open where a leg ends (src/line.c clear_leg); the spill opens from an answer instead. */
const LEG_END_SCENES = ['stones', 'bell', 'ford', 'cut', 'dawn'];
/**
 * The result card on top of a leg-end scene (#72): the leg held in large type, five pips, the cell left,
 * then the failures (the outcome) and the time in the red (a resource), amber when they are not 0. First
 * light adds the night clock. A heavy scene gets one plain grey line and nothing green or gold.
 * @param {Scene} s
 */
function legResult(s) {
  if (!ls || !LEG_END_SCENES.includes(s.id)) return null;
  const box = document.createElement('div');
  box.id = 'scene-result';
  box.lang = getLang();
  const n = String(Math.min(ls.leg, 5));
  if (s.heavy) {
    box.className = 'quiet';
    box.textContent = obs('res-reached').replace('{n}', n);
    return box;
  }
  const dawn = s.id === 'dawn';
  box.className = dawn ? 'dawn' : 'cleared';
  const head = document.createElement('p');
  head.className = 'result-head';
  head.textContent = dawn ? obs('res-dawn') : obs('res-leg').replace('{n}', n);
  const pips = document.createElement('p');
  pips.className = 'result-pips';
  pips.setAttribute('aria-hidden', 'true');
  pips.textContent = '●'.repeat(Number(n)) + '○'.repeat(5 - Number(n));
  const list = document.createElement('dl');
  /** @type {[string, string, string, boolean][]} icon, label key, value, cost */
  const rows = [
    ['◔', 'res-cell', ls.charge.toFixed(2), false],
    ['✕', 'res-fails', String(ls.fails), ls.fails > 0],
    ['▼', 'res-red', `${ls.red.toFixed(0)} t`, ls.red > 0],
  ];
  if (dawn) rows.push(['◷', 'res-clock', `${ls.time.toFixed(0)} t`, false]);
  for (const [icon, key, value, cost] of rows) {
    const row = document.createElement('div');
    if (cost) row.className = 'cost';
    const dt = document.createElement('dt');
    dt.className = 'res-label';
    dt.textContent = `${icon} ${obs(key)}`;
    const dd = document.createElement('dd');
    dd.className = 'res-value';
    dd.textContent = value;
    row.append(dt, dd);
    list.append(row);
  }
  box.append(head, pips, list);
  return box;
}
/** @param {number} option */
function lineAnswer(option) {
  if (!ls || ls.scene < 0) return;
  if (ls.scene === 6) {
    lineReset(false);
    return;
  }
  core()._lw_answer(option);
  const now = lineRead();
  ls = now;
  showScene();
  linePause(now.scene >= 0);
  lineUpdate();
  lineDraw();
}
/**
 * @param {number} value
 * @param {number} digits
 */
function fmtSigned(value, digits) {
  return value.toFixed(digits).replace('-', '−');
}
/** @returns {[string, Record<string, string>]} the dictionary key of the goal and its values */
function lineGoal() {
  if (!ls || lineDone()) return ['goal-over', {}];
  if (ls.drift > 0) return ['goal-drift', {}];
  const church = ls.leg === 1,
    held = { h: ls.held.toFixed(1), n: ls.holdNeed.toFixed(0) };
  if (ls.holdNeed > 0 && ls.held > 0) return [church ? 'goal-church' : 'goal-ford-ring', held];
  if (ls.holdNeed > 0 && !church) return ['goal-ford', {}];
  return ['goal-mark', { mark: obs(`${markName(ls.target)}-low`) }];
}
function lineUpdate() {
  if (!ls) return;
  const leg = Math.min(ls.leg, 4),
    red = ls.charge < ls.redLine;
  say($('line-leg'), lineDone() ? 'leg-dawn' : LEG_NAMES[leg]);
  say($('line-title'), lineDone() ? 'l-title-over' : 'l-title');
  const [goalKey, goalValues] = lineGoal();
  say($('line-goal'), goalKey, goalValues);
  const goal = $('line-goal').textContent ?? '';
  const call =
    ls.scene >= 0 || lineDone()
      ? ''
      : !ls.count
        ? ls.leg === 4
          ? 'The voice wire hums.'
          : ''
        : ls.cue === 1
          ? 'Kit: “Brake! It’s coming in too fast!”'
          : ls.cue === 2
            ? 'Kit: “It’s on my mark. Let it go.”'
            : '';
  const ja = getLang() === 'ja';
  const callJa = !call
    ? ''
    : ls.cue === 1 && ls.count
      ? CALLS_JA.brake
      : ls.cue === 2 && ls.count
        ? CALLS_JA.mark
        : CALLS_JA.wire;
  const callShown = ja ? callJa : call;
  if ($('line-call').textContent !== callShown) $('line-call').textContent = callShown;
  fallback($('line-call'), false);
  $('l-charge').textContent = ls.charge.toFixed(2);
  $('cell-row').dataset.red = String(red);
  $('cell-bar').style.width = `${Math.max(0, Math.min(100, (ls.charge / 0.8) * 100))}%`;
  $('cell-red').style.left = `${(ls.redLine / 0.8) * 100}%`;
  $('l-speed').textContent = fmtSigned(ls.vRead, 3);
  $('l-remaining').textContent = fmtSigned(ls.remaining, 1);
  const m = ls.motor;
  say($('l-motor'), Math.abs(m) < 0.02 ? 'motor-stop' : m > 0 ? 'motor-down' : 'motor-up', {
    p: String(Math.round(Math.abs(m) * 100)),
  });
  $('l-clock').textContent = ls.time.toFixed(0);
  $('l-red').textContent = ls.red.toFixed(0);
  $('l-lost').textContent = String(ls.fails);
  const banner = $('line-banner');
  // A held mark is shown by the burst over the whole line (web/celebrate.mjs), not by the small banner.
  banner.hidden = !ls.banner || ls.banner === 1 || ls.scene >= 0;
  if (ls.banner > 0) say(banner, `banner-${ls.banner}`);
  else banner.textContent = '';
  banner.dataset.kind = ls.banner === 1 ? 'clear' : 'fail';
  window.lineView = {
    ...ls,
    paused: linePaused,
    scene: ls.scene >= 0 ? SCENES[ls.scene].id : null,
    bannerShown: !banner.hidden,
    bannerText: banner.textContent,
    heavyLog: heavyLog.map((h) => ({ ...h })),
    sceneText: $('scene').hidden ? '' : $('scene-text').textContent,
    goalText: goal,
    callText: call,
    untranslated: UNTRANSLATED,
    coach: nightCoach.view(),
    resultKind: document.getElementById('scene-result')?.className ?? null,
    resultText: document.getElementById('scene-result')?.textContent ?? '',
    burstLeg: performance.now() / 1000 - burstAt <= BURST_SECONDS ? burstLeg : 0,
    gauge: gaugeAt,
  };
  if (mode === 'line') {
    afterRecordChange(
      observeLine(recordsState, {
        sceneId: ls.scene >= 0 ? SCENES[ls.scene].id : null,
        leg: ls.leg,
        route: ls.route,
        ending: ls.ending,
        fails: ls.fails,
      }),
    );
  }
}
/** @param {number} seconds */
function lineFrame(seconds) {
  if (!ls) return;
  if (mode === 'line' && !linePaused && !lineDone() && ls.scene < 0 && !document.hidden) {
    // One C frame is 0.2 t of the night; 5 t per real second.
    lineAcc += seconds * 25 * lineRate;
    const frames = Math.min(Math.floor(lineAcc), 6 * lineRate);
    lineAcc -= Math.floor(lineAcc);
    if (frames) {
      core()._lw_command(motorWanted());
      core()._lw_tick(frames);
      ls = lineRead();
      lineLearn(performance.now());
    }
    if (ls.scene >= 0) {
      showScene();
      linePause(true);
    } else if (lineDone()) linePause(true);
  }
  lineUpdate();
  lineDraw();
}
/**
 * What the night lesson counts (the motor wound up, let go while the turn coasts, the brake) and the short
 * notes the first time something new shows up (#75): all read from the C values, nothing is changed.
 * @param {number} now milliseconds
 */
function lineLearn(now) {
  if (!ls) return;
  if (ls.motor > 0.3) nightDid.down = true;
  if (nightDid.down && Math.abs(ls.motor) < 0.02 && Math.abs(ls.v) > 0.02) nightDid.coast = true;
  if (ls.motor < -0.3) nightDid.brake = true;
  if (ls.banner === 2) nightCoach.tellOnce('tell-lost', now);
  else if (ls.banner === 3) nightCoach.tellOnce('tell-dry', now);
  else if (ls.banner === 4) nightCoach.tellOnce('tell-knock', now);
  else if (ls.leak > 0) nightCoach.tellOnce('tell-leak', now);
  else if (ls.leg >= 1 && ls.charge < ls.redLine) nightCoach.tellOnce('tell-red', now);
  else if (ls.leg >= 1 && ls.wobble > 0.1) nightCoach.tellOnce('tell-wobble', now);
}
/**
 * @param {KeyboardEvent} e
 * @param {boolean} down
 */
function lineKey(e, down) {
  if (!ls || targetMatches(e.target, 'input,select,textarea')) return;
  const key = e.key.toLowerCase();
  const name =
    key === 'a' || key === 'arrowleft' ? 'up' : key === 'd' || key === 'arrowright' ? 'down' : null;
  if (name) {
    e.preventDefault();
    if (!down) {
      lineHeld.delete(name);
      reflectMotor();
      return;
    }
    if (ls.scene >= 0 || lineDone()) return;
    if (linePaused) linePause(false);
    lineHeld.add(name);
    reflectMotor();
  } else if (
    down &&
    !e.repeat &&
    key === ' ' &&
    !targetMatches(e.target, 'button,a') &&
    ls.scene < 0 &&
    !lineDone()
  ) {
    e.preventDefault();
    linePause(!linePaused);
  }
}
function lineDraw() {
  if (!ls || $('line').hidden) return;
  document.body.dataset.mode = mode;
  const box = lineCanvas.getBoundingClientRect(),
    dpr = Math.min(devicePixelRatio || 1, 2);
  const w = box.width,
    h = box.height;
  if (!w || !h) return;
  if (lineCanvas.width !== Math.round(w * dpr) || lineCanvas.height !== Math.round(h * dpr)) {
    lineCanvas.width = Math.round(w * dpr);
    lineCanvas.height = Math.round(h * dpr);
  }
  const c = lctx;
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  c.clearRect(0, 0, w, h);
  c.font = '14px system-ui';
  c.textBaseline = 'middle';
  /**
   * @param {string} t
   * @param {number} x
   * @param {number} y
   * @param {CanvasTextAlign} [align]
   */
  const text = (t, x, y, colour = '#c6d3dd', align = /** @type {CanvasTextAlign} */ ('left')) => {
    c.fillStyle = colour;
    c.textAlign = align;
    c.fillText(t, x, y);
  };
  /**
   * @param {number} x1
   * @param {number} y1
   * @param {number} x2
   * @param {number} y2
   * @param {string} colour
   */
  const seg = (x1, y1, x2, y2, colour, width = 1) => {
    c.strokeStyle = colour;
    c.lineWidth = width;
    c.beginPath();
    c.moveTo(x1, y1);
    c.lineTo(x2, y2);
    c.stroke();
  };
  const topH = h * 0.58,
    left = 44,
    right = w - 14,
    pw = right - left;
  // Upper panel: the field around the turn (phi and energy density from C), with the next mark if it is in view.
  const field = core();
  const count = field._lw_count(),
    ptr = field._lw_samples();
  const sm = field.HEAPF64.subarray(ptr / 8, ptr / 8 + count * 2);
  const ptop = Math.min(topH * 0.55, offsetHeightOf('.line-top') + 44),
    pbot = topH - 34;
  /** @param {number} v */
  const phiY = (v) => pbot - (v / (2 * Math.PI)) * (pbot - ptop) * 0.62;
  /** @type {[number, string][]} */
  const levels = [
    [0, '0'],
    [Math.PI, 'π'],
    [2 * Math.PI, '2π'],
  ];
  for (const [f, t] of levels) {
    const y = phiY(f);
    seg(left, y, right, y, '#2b4153');
    text(t, left - 8, y, '#c6d3dd', 'right');
  }
  /** @param {number} i */
  const xs = (i) => left + (i / (count - 1)) * pw;
  let maxD = 2;
  for (let i = 0; i < count; i++) maxD = Math.max(maxD, sm[2 * i + 1]);
  /** @param {number} v */
  const dY = (v) => pbot - (v / maxD) * (pbot - ptop) * 0.3;
  const tx = left + ((ls.target - (ls.x - 12)) / 24) * pw;
  if (tx > left && tx < right) {
    c.setLineDash([6, 5]);
    seg(tx, ptop - 6, tx, pbot, '#9fe0a8', 1.6);
    c.setLineDash([]);
    text(
      obs('mark-label').replace('{mark}', obs(markName(ls.target))),
      Math.min(Math.max(tx, left + 60), right - 60),
      ptop - 18,
      '#9fe0a8',
      'center',
    );
  }
  c.beginPath();
  for (let i = 0; i < count; i++) {
    const y = dY(sm[2 * i + 1]);
    if (i) c.lineTo(xs(i), y);
    else c.moveTo(xs(i), y);
  }
  c.strokeStyle = '#f4b968';
  c.lineWidth = 1.6;
  c.stroke();
  c.beginPath();
  for (let i = 0; i < count; i++) {
    const y = phiY(sm[2 * i]);
    if (i) c.lineTo(xs(i), y);
    else c.moveTo(xs(i), y);
  }
  c.strokeStyle = '#81e1f4';
  c.lineWidth = 2.4;
  c.stroke();
  text('φ / rad', left, pbot + 18, '#81e1f4');
  text(obs('c-density'), left + 72, pbot + 18, '#f4b968');
  text(`x = ${fmtSigned(ls.x, 1)}`, right, pbot + 18, '#c6d3dd', 'right');
  // Lower panel: the whole line, its posts and marks; water past the water line once the spill has come.
  const ly = topH + (h - topH) * 0.48;
  /** @param {number} x */
  const X = (x) => left + ((x + 52) / 104) * pw;
  seg(left, topH + 2, right, topH + 2, '#304252');
  const wet = ls.leg >= 3,
    cut = ls.leg >= 4;
  if (wet) {
    c.fillStyle = '#2a5d7a55';
    c.fillRect(X(38), ly - 26, X(52) - X(38), 52);
    text(obs('c-water'), X(45), ly + 40, '#8fc4dd', 'center');
  }
  for (let x = -52; x <= 52; x += 4) {
    const broken = cut && x > 22;
    seg(X(x), ly - 10, X(x) + (broken ? 6 : 0), ly + 10, broken ? '#56656f' : '#7d8f9c', 1.4);
  }
  seg(X(-52), ly - 10, cut ? X(22) : X(52), ly - 10, '#a9bbc8', 1);
  for (const [p, name] of MARKS) {
    const active = Math.abs(p - ls.target) < 0.01 && !lineDone();
    if (!active && !(p === 18 || p === -10 || p === 20)) continue;
    seg(X(p), ly - 22, X(p), ly + 14, active ? '#9fe0a8' : '#6c8090', active ? 2.5 : 1);
    if (active) text(obs(name), X(p), ly + 28, '#9fe0a8', 'center');
  }
  text(obs('c-dam'), left, topH + 22, '#c6d3dd');
  text(obs('c-lowfield'), right, topH + 22, '#c6d3dd', 'right');
  const px = X(ls.x);
  c.beginPath();
  c.arc(px, ly - 10, 8, 0, Math.PI * 2);
  c.fillStyle = '#81e1f4';
  c.fill();
  const arrow = Math.max(-60, Math.min(60, ls.v * 120));
  if (Math.abs(arrow) > 2) {
    seg(px, ly - 10, px + arrow, ly - 10, '#e6edf2', 2);
  }
  drawLineMoments(c, w, h, px, ly - 10);
}
/**
 * The Flood Line's layer of success and progress (web/celebrate.mjs, docs/feedback.md): the motor or
 * red-cell frame and the corner gauge while a leg is run, then the mark-held burst over the whole line.
 * @param {CanvasRenderingContext2D} c
 * @param {number} w
 * @param {number} h
 * @param {number} mx the turn on the line (it stands on the mark it has just held)
 * @param {number} my
 */
function drawLineMoments(c, w, h, mx, my) {
  if (!ls) return;
  const now = performance.now() / 1000,
    running = mode === 'line' && !lineDone() && ls.scene < 0;
  if (running) {
    const motor = !linePaused && Math.abs(ls.motor) > 0.02 && ls.drift <= 0;
    drawFrame(c, w, h, motor ? 'motor' : ls.charge < ls.redLine ? 'red' : null, now);
    drawGauge(c, w, {
      charge: ls.charge,
      redLine: ls.redLine,
      remaining: ls.remaining,
      span: Math.abs(ls.target - ls.from),
      vRead: ls.vRead,
      held: ls.held,
      holdNeed: ls.holdNeed,
      leak: ls.leak,
      leg: ls.leg,
    });
    gaugeAt = gaugeBox(w);
  } else gaugeAt = null;
  const held = ls.banner === 1 && ls.scene < 0;
  // A scene takes the whole line: a burst still running stops rather than play on behind it or after it.
  if (ls.scene >= 0) burstAt = -BURST_SECONDS;
  if (held && !bannerSeen) {
    burstAt = now;
    burstLeg = ls.leg;
  }
  bannerSeen = held;
  drawBurst(c, { w, h, mx, my }, now - burstAt, burstLeg);
}
for (const button of buttonsOf('[data-motor]')) {
  const name = button.dataset.motor;
  button.addEventListener('pointerdown', (e) => {
    if (!ls || !name || ls.scene >= 0 || lineDone() || e.button !== 0) return;
    e.preventDefault();
    button.setPointerCapture(e.pointerId);
    if (linePaused) linePause(false);
    linePointers.set(e.pointerId, name);
    reflectMotor();
  });
  for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture'])
    button.addEventListener(ev, (e) => {
      if (e instanceof PointerEvent) linePointers.delete(e.pointerId);
      reflectMotor();
    });
}
$('line-pause').addEventListener('click', () => {
  if (ls && ls.scene < 0 && !lineDone()) linePause(!linePaused);
});
$('line-restart').addEventListener('click', () => lineReset(false));
$('back-line').addEventListener('click', () => {
  if (collide) collide.pause();
  mode = 'entry';
  $('observatory').hidden = true;
  $('line').hidden = false;
  $('welcome').hidden = false;
  shownScene = -2;
  $('scene').hidden = true;
});
$('line-leave').addEventListener('click', () => {
  mode = 'entry';
  linePause(true);
  $('scene').hidden = true;
  shownScene = -2;
  $('welcome').hidden = false;
});
// ------------------------------------------------------------------ how to play
// help.js draws the page (a shared file, copied unchanged), help_text.mjs has its words. Whatever was
// running waits while the page is open and goes on afterwards.
/** @type {(() => void)[]} */
let resume = [];
const help = window.TmHelp.mount({
  text,
  icons,
  lang: getLang,
  setLang,
  button: () => $(mode === 'free' ? 'help-lab' : 'help'),
  pause: (on) => {
    if (!on) {
      for (const go of resume) go();
      resume = [];
      return;
    }
    if (mode === 'line' && !linePaused) {
      linePause(true);
      resume.push(() => linePause(false));
    }
    if (mode === 'free' && !paused) {
      setPaused(true);
      resume.push(() => setPaused(false));
    }
    if (window.collideView?.running && collide) {
      collide.pause();
      resume.push(() => $('collide-run').click());
    }
  },
  place: () => [mode, ls?.leg, ls?.scene, $('welcome').hidden, getLang()],
  clock: () => (mode === 'free' ? core()._fr_time() : (ls?.time ?? 0)),
  play: () => {
    lineStart();
    const answer = $('scene-options').firstElementChild;
    if (answer instanceof HTMLElement) answer.click();
  },
  extra: [
    {
      text: { ja: '手順の札をもう一度見る', en: 'See the step-by-step cards again' },
      run: () => howto.open(),
    },
  ],
});
for (const id of ['help', 'help-lab']) $(id).addEventListener('click', help.open);
// Common read-only test hook for the automated playability check (phone-sized, touch only).
// Logical units are the canvas's CSS pixels. DOM words and buttons are measured by the gate directly.
// The gate maps logical points through the largest visible canvas: the line in the story, the plot in free observation.
/** @param {HTMLCanvasElement} c */
const area = (c) => {
  const r = c.getBoundingClientRect();
  return r.width * r.height;
};
const gateCanvas = () => (area(canvas) > area(lineCanvas) ? canvas : lineCanvas);
/** @param {Element | null} el */
function fromCanvas(el) {
  if (!el || (el instanceof HTMLElement && el.hidden) || !el.getClientRects().length) return null;
  const cb = gateCanvas().getBoundingClientRect(),
    r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2 - cb.left, y: r.top + r.height / 2 - cb.top };
}
// ------------------------------------------------------------------ music (docs/bgm.md)
// Ballad in the entry and the observatory, a pulse track while the night runs, quiet music under a
// scene and its own track for the dawn. Nothing loads before the first press.
const music = new BgmPlayer();
const muteButton = $as('mute', HTMLButtonElement);
let muted = false;
/** @param {boolean} value */
function setMuted(value) {
  muted = value;
  muteButton.setAttribute('aria-pressed', String(muted));
  muteButton.setAttribute('aria-label', obs(muted ? 'play' : 'mute'));
  muteButton.title = obs(muted ? 'mute-off' : 'mute-on');
}
muteButton.addEventListener('click', () => setMuted(!muted));
// ------------------------------------------------------------------ languages (docs/i18n.md)
// One switch for the whole page. Screens not yet moved to the dictionary stay English (marked lang="en").
const langButton = $as('lang', HTMLButtonElement);
onLang((lang) => {
  langButton.textContent = obs('lang');
  langButton.lang = lang === 'en' ? 'ja' : 'en';
  langButton.setAttribute('aria-label', obs('lang-label'));
  setMuted(muted);
  syncRecordsButtons();
  recordsModal.refresh();
  // C2 (#79): the night's words follow the switch at once, not on the next frame.
  if (ls) lineUpdate();
  // C3 (#80): an open scene is drawn again in the new language; its choice still waits for a press.
  if (ls && ls.scene >= 0 && mode === 'line') showScene(true);
});
langButton.onclick = () => setLang(getLang() === 'en' ? 'ja' : 'en');
setLang(startLang());
window.addEventListener('pointerdown', () => music.unlock(), true);
window.addEventListener(
  'keydown',
  (e) => {
    music.unlock();
    if (e.key.toLowerCase() === 'm' && !e.repeat && !targetMatches(e.target, 'input,select'))
      setMuted(!muted);
  },
  true,
);
const musicCue = () => {
  const s = ls && mode === 'line' && ls.scene >= 0 ? SCENES[ls.scene] : null;
  return cue({ mode, scene: s ? s.id : null, heavy: Boolean(s?.heavy), paused: linePaused });
};
function musicFrame() {
  music.set(musicCue(), muted);
  window.musicView = { cue: musicCue(), ...music.state() };
}
window.__tmGate = {
  version: 1,
  get logical() {
    const r = gateCanvas().getBoundingClientRect();
    return { w: r.width || 1, h: r.height || 1 };
  },
  scene: () =>
    mode === 'entry'
      ? 'title'
      : mode === 'free'
        ? 'observatory'
        : !ls
          ? 'loading'
          : ls.scene >= 0
            ? `scene:${SCENES[ls.scene].id}`
            : lineDone()
              ? 'done'
              : linePaused
                ? 'paused'
                : 'play',
  // The first goal: the night's first conversation answered (the hut scene closed, the first turn on its way).
  goal: () => Boolean(mode === 'line' && ls && (ls.leg > 0 || (ls.scene < 0 && ls.count > 0))),
  objective: () => (mode === 'line' ? $('line-goal').textContent : 'Run the flood line'),
  texts: () => [],
  targets: () => [],
  // The turn moves along one axis under a held motor, not under a steered player.
  player: () => null,
  // Where a player who reads the screen would tap next: the entry button, the open scene's first answer, or Resume.
  hint: () => {
    if (mode === 'entry') return fromCanvas($('line-start'));
    if (mode === 'free') return fromCanvas($('back-line'));
    if (mode !== 'line' || !ls) return null;
    if (ls.scene >= 0) return fromCanvas($('scene-options').firstElementChild);
    if (linePaused && !lineDone()) return fromCanvas($('line-pause'));
    return null;
  },
};
try {
  field = await createField();
  field._fr_reset(0);
  $as('start', HTMLButtonElement).disabled = false;
  $as('line-start', HTMLButtonElement).disabled = false;
  collide = initCollide(field);
  $as('collide-open', HTMLButtonElement).disabled = false;
  field._lw_reset();
  ls = lineRead();
  $('load-status').dataset.i18n = 'w-ready';
  say($('load-status'), 'w-ready');
  requestAnimationFrame(frame);
} catch {
  $('load-status').dataset.i18n = 'w-failed';
  say($('load-status'), 'w-failed');
  $('start').textContent = 'Field unavailable';
  $('line-start').textContent = 'Field unavailable';
}
