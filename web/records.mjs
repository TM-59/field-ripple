// Records catalog, independent persistence, redacted view model, modal overlay, and 5-stage title
// progression for Field Ripple. Pure geometric inline SVG icons (no emoji).
import { OBS } from './i18n.mjs';

export const RECORDS_KEY = 'field-ripple.collection.v1';
export const TITLE_STAGE_COUNT = 5;

/** @typedef {'en' | 'ja'} Lang */
/** @typedef {'scenes' | 'endings' | 'routes' | 'feats'} ShelfId */
/** @typedef {'lamp' | 'dawn' | 'fork' | 'wave'} IconKind */

/**
 * @typedef {object} RecordDef
 * @property {string} id
 * @property {ShelfId} shelf
 * @property {IconKind} icon
 * @property {boolean} spoiler
 */

/**
 * @typedef {object} RecordsState
 * @property {Set<string>} unlocked
 * @property {Set<string>} unseen
 * @property {string[]} unknown
 */

/** @type {readonly { id: ShelfId; titleKey: string }[]} */
export const SHELVES = [
  { id: 'scenes', titleKey: 'rec-shelf-scenes' },
  { id: 'endings', titleKey: 'rec-shelf-endings' },
  { id: 'routes', titleKey: 'rec-shelf-routes' },
  { id: 'feats', titleKey: 'rec-shelf-feats' },
];

/** @type {readonly RecordDef[]} */
export const ITEMS = [
  { id: 'scene.hut', shelf: 'scenes', icon: 'lamp', spoiler: false },
  { id: 'scene.stones', shelf: 'scenes', icon: 'lamp', spoiler: false },
  { id: 'scene.bell', shelf: 'scenes', icon: 'lamp', spoiler: false },
  { id: 'scene.spill', shelf: 'scenes', icon: 'lamp', spoiler: true },
  { id: 'scene.ford', shelf: 'scenes', icon: 'lamp', spoiler: true },
  { id: 'scene.cut', shelf: 'scenes', icon: 'lamp', spoiler: true },
  { id: 'scene.dawn', shelf: 'scenes', icon: 'lamp', spoiler: false },
  { id: 'ending.ford', shelf: 'endings', icon: 'dawn', spoiler: false },
  { id: 'ending.siren', shelf: 'endings', icon: 'dawn', spoiler: false },
  { id: 'route.mill', shelf: 'routes', icon: 'fork', spoiler: false },
  { id: 'route.church', shelf: 'routes', icon: 'fork', spoiler: false },
  { id: 'feat.first_leg', shelf: 'feats', icon: 'wave', spoiler: false },
  { id: 'feat.clean_night', shelf: 'feats', icon: 'wave', spoiler: false },
  { id: 'feat.contraction', shelf: 'feats', icon: 'wave', spoiler: false },
  { id: 'feat.collision', shelf: 'feats', icon: 'wave', spoiler: false },
  { id: 'feat.breather', shelf: 'feats', icon: 'wave', spoiler: false },
];

const KNOWN_IDS = new Set(ITEMS.map((item) => item.id));

/**
 * @param {Lang} lang
 * @param {string} key
 * @returns {string}
 */
function word(lang, key) {
  return OBS[lang][key] ?? OBS.en[key] ?? key;
}

/** @returns {RecordsState} */
export function createRecordsState() {
  return { unlocked: new Set(), unseen: new Set(), unknown: [] };
}

/**
 * Parses serialized collection JSON. Unknown IDs are kept so future schemas survive round-trips.
 * Malformed JSON yields an empty state without throwing.
 * @param {string | null | undefined} raw
 * @returns {RecordsState}
 */
export function parseRecords(raw) {
  const state = createRecordsState();
  if (!raw) return state;
  /** @type {unknown} */
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return state;
  }
  if (!parsed || typeof parsed !== 'object') return state;
  const obj = /** @type {{ unlocked?: unknown; unseen?: unknown }} */ (parsed);
  if (Array.isArray(obj.unlocked)) {
    for (const id of obj.unlocked) {
      if (typeof id !== 'string') continue;
      if (KNOWN_IDS.has(id)) state.unlocked.add(id);
      else if (!state.unknown.includes(id)) state.unknown.push(id);
    }
  }
  if (Array.isArray(obj.unseen)) {
    for (const id of obj.unseen) {
      if (typeof id === 'string' && state.unlocked.has(id)) state.unseen.add(id);
    }
  }
  return state;
}

/**
 * @param {RecordsState} state
 * @returns {string}
 */
export function encodeRecords(state) {
  return JSON.stringify({
    v: 1,
    unlocked: [...state.unlocked, ...state.unknown],
    unseen: [...state.unseen],
  });
}

/**
 * @param {RecordsState} state
 * @param {string[]} ids
 * @returns {boolean} true if any known record became newly unlocked
 */
export function unlockIds(state, ids) {
  let changed = false;
  for (const id of ids) {
    if (!KNOWN_IDS.has(id) || state.unlocked.has(id)) continue;
    state.unlocked.add(id);
    state.unseen.add(id);
    changed = true;
  }
  return changed;
}

/**
 * Marks all currently unseen unlocks as viewed.
 * @param {RecordsState} state
 * @returns {boolean}
 */
export function markViewed(state) {
  if (state.unseen.size === 0) return false;
  state.unseen.clear();
  return true;
}

/**
 * Completion percentage across all known records (floored; 100% only when every item is unlocked).
 * @param {RecordsState} state
 * @returns {number}
 */
export function completionPercent(state) {
  const total = ITEMS.length;
  if (total === 0) return 0;
  const got = state.unlocked.size;
  if (got >= total) return 100;
  return Math.min(99, Math.floor((got * 100) / total));
}

/**
 * Computes the 5-stage evolving title screen index (0..4) strictly from collection state.
 * Monotonic as records unlock; resets only if the collection storage is cleared.
 * @param {RecordsState} state
 * @returns {number}
 */
export function titleStage(state) {
  const pct = completionPercent(state);
  const u = state.unlocked;
  if (u.has('ending.ford') || u.has('ending.siren') || pct >= 85) return 4;
  if (u.has('scene.ford') || u.has('scene.cut') || pct >= 55) return 3;
  if (u.has('scene.bell') || u.has('route.mill') || u.has('route.church') || pct >= 25) return 2;
  if (u.size >= 1) return 1;
  return 0;
}

/**
 * Relative asset URL for a title stage index (0..4).
 * @param {number} stage
 * @returns {string}
 */
export function titleStageAsset(stage) {
  const clamped = Math.max(0, Math.min(TITLE_STAGE_COUNT - 1, Math.floor(stage)));
  return `./assets/title-stage-${clamped}.jpg`;
}

/**
 * Observes a Flood Line snapshot (C state values) and unlocks any earned records.
 * @param {RecordsState} state
 * @param {{ sceneId: string | null; leg: number; route: number; ending: number; fails: number }} snap
 * @returns {boolean}
 */
export function observeLine(state, snap) {
  /** @type {string[]} */
  const hit = [];
  if (snap.sceneId && KNOWN_IDS.has(`scene.${snap.sceneId}`)) hit.push(`scene.${snap.sceneId}`);
  if (snap.leg >= 1) hit.push('feat.first_leg');
  if (snap.leg >= 2 || snap.sceneId === 'bell' || snap.sceneId === 'spill') {
    if (snap.route === 0) hit.push('route.mill');
    else if (snap.route === 1) hit.push('route.church');
  }
  if (snap.sceneId === 'dawn') {
    hit.push(snap.ending === 0 ? 'ending.ford' : 'ending.siren');
    if (snap.fails === 0) hit.push('feat.clean_night');
  }
  return unlockIds(state, hit);
}

/**
 * Observes Free observation measurements.
 * @param {RecordsState} state
 * @param {{ velocity: number; width: number; time: number }} snap
 * @returns {boolean}
 */
export function observeFree(state, snap) {
  if (snap.time >= 1 && Math.abs(snap.velocity) >= 0.85 && snap.width <= 0.5) {
    return unlockIds(state, ['feat.contraction']);
  }
  return false;
}

/**
 * Observes Collisions & breathers lab state.
 * @param {RecordsState} state
 * @param {{ mode: number; time: number; start: number }} snap
 * @returns {boolean}
 */
export function observeCollide(state, snap) {
  const elapsed = snap.time - snap.start;
  if (snap.mode === 0 && elapsed >= 20) return unlockIds(state, ['feat.collision']);
  if (snap.mode === 1 && elapsed >= 10) return unlockIds(state, ['feat.breather']);
  return false;
}

/**
 * @param {RecordsState} state
 * @param {Lang} lang
 * @returns {string}
 */
export function buttonLabel(state, lang) {
  return word(lang, 'rec-btn').replace('{pct}', String(completionPercent(state)));
}

/**
 * Builds the redacted view model. Locked entries never carry their real title or description.
 * @param {RecordsState} state
 * @param {Lang} lang
 */
export function recordsViewModel(state, lang) {
  const pct = completionPercent(state);
  const got = state.unlocked.size;
  const total = ITEMS.length;
  const shelves = SHELVES.map((sh) => {
    const defs = ITEMS.filter((item) => item.shelf === sh.id);
    const items = defs.map((def) => {
      const unlocked = state.unlocked.has(def.id);
      if (!unlocked) {
        const hint = word(lang, `rec-${def.id}-hint`);
        return {
          id: def.id,
          icon: def.icon,
          unlocked: false,
          isNew: false,
          title: '???',
          text: hint,
          aria: word(lang, 'rec-locked-aria').replace('{hint}', hint),
        };
      }
      const title = word(lang, `rec-${def.id}-title`);
      const desc = word(lang, `rec-${def.id}-desc`);
      return {
        id: def.id,
        icon: def.icon,
        unlocked: true,
        isNew: state.unseen.has(def.id),
        title,
        text: desc,
        aria: word(lang, 'rec-unlocked-aria').replace('{title}', title).replace('{desc}', desc),
      };
    });
    const shelfGot = items.filter((card) => card.unlocked).length;
    const shelfPct =
      items.length === 0
        ? 0
        : shelfGot >= items.length
          ? 100
          : Math.min(99, Math.floor((shelfGot * 100) / items.length));
    return {
      id: sh.id,
      title: word(lang, sh.titleKey),
      got: shelfGot,
      total: items.length,
      pct: shelfPct,
      items,
    };
  });
  return {
    lang,
    title: word(lang, 'rec-title'),
    close: word(lang, 'rec-close'),
    newLabel: word(lang, 'rec-new'),
    pct,
    got,
    total,
    stage: titleStage(state),
    stageCount: TITLE_STAGE_COUNT,
    shelves,
  };
}

/**
 * Reads persisted state from browser storage safely.
 * @returns {RecordsState}
 */
export function loadRecords() {
  try {
    return parseRecords(localStorage.getItem(RECORDS_KEY));
  } catch {
    return createRecordsState();
  }
}

/**
 * Saves state to browser storage safely.
 * @param {RecordsState} state
 */
export function saveRecords(state) {
  try {
    localStorage.setItem(RECORDS_KEY, encodeRecords(state));
  } catch {
    // Storage unavailable or blocked; gameplay continues normally.
  }
}

/** @param {string} s */
function esc(s) {
  return s
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

/**
 * Pure geometric inline SVG silhouette + padlock (zero emoji).
 * @param {IconKind} kind
 * @param {boolean} unlocked
 */
function iconSvg(kind, unlocked) {
  const fg = unlocked ? '#e6f1f6' : '#0b141e';
  const acc = unlocked ? '#6ad7f2' : '#0b141e';
  const warm = unlocked ? '#f0b868' : '#0b141e';
  let body = '';
  if (kind === 'lamp') {
    body =
      `<rect x="13" y="13" width="14" height="17" rx="3" fill="none" stroke="${fg}" stroke-width="2.4"/>` +
      `<circle cx="20" cy="21" r="4" fill="${warm}"/>` +
      `<path d="M16 10h8M15 30h10" stroke="${fg}" stroke-width="2.4" stroke-linecap="round"/>`;
  } else if (kind === 'dawn') {
    body =
      `<path d="M7 28h26" stroke="${fg}" stroke-width="2.4" stroke-linecap="round"/>` +
      `<path d="M11 28a9 9 0 0 1 18 0" fill="${warm}"/>` +
      `<path d="M20 9v5M11 14l3 3M29 14l-3 3" stroke="${warm}" stroke-width="2.2" stroke-linecap="round"/>`;
  } else if (kind === 'fork') {
    body =
      `<path d="M9 20h10l9-8M19 20l9 8" fill="none" stroke="${fg}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<circle cx="9" cy="20" r="3" fill="${acc}"/><circle cx="29" cy="12" r="3" fill="${warm}"/><circle cx="29" cy="28" r="3" fill="${acc}"/>`;
  } else {
    body =
      `<path d="M6 27c6 0 9-14 14-14s8 14 14 14" fill="none" stroke="${acc}" stroke-width="3" stroke-linecap="round"/>` +
      `<circle cx="20" cy="13" r="2.6" fill="${warm}"/>`;
  }
  const lock = unlocked
    ? ''
    : '<rect x="25" y="24" width="11" height="10" rx="2" fill="#0b141e" stroke="#dbe8f0" stroke-width="1.5"/>' +
      '<path d="M27.5 24v-2.6a3 3 0 0 1 6 0V24" fill="none" stroke="#dbe8f0" stroke-width="1.5"/>';
  return `<svg class="frrec-svg" viewBox="0 0 40 40" width="40" height="40" aria-hidden="true">${body}${lock}</svg>`;
}

/**
 * Mounts the full-screen Records overlay and returns its controller.
 * @param {{
 *   state: RecordsState;
 *   getLang: () => Lang;
 *   onPause: (paused: boolean) => void;
 *   onViewed: () => void;
 * }} opts
 */
export function mountRecordsModal(opts) {
  const overlay = document.createElement('div');
  overlay.id = 'fr-records';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.hidden = true;
  document.body.append(overlay);

  let isOpen = false;
  /** @type {HTMLElement | null} */
  let opener = null;

  function render() {
    const data = recordsViewModel(opts.state, opts.getLang());
    overlay.lang = data.lang;
    overlay.setAttribute('aria-label', data.title);
    let html =
      `<div class="frrec-inner">` +
      `<div class="frrec-sticky">` +
      `<div class="frrec-bar"><h2 class="frrec-h">${esc(data.title)}</h2>` +
      `<div class="frrec-summary-inline"><span class="frrec-pct">${data.pct}%</span>` +
      `<span class="frrec-count">${data.got} / ${data.total}</span></div>` +
      `<button type="button" class="frrec-close">${esc(data.close)}</button></div>` +
      `<div class="frrec-meter" role="progressbar" aria-valuenow="${data.pct}" aria-valuemin="0" aria-valuemax="100">` +
      `<span class="frrec-fill" style="width:${data.pct}%"></span></div>` +
      `</div>`;
    for (const sh of data.shelves) {
      html +=
        `<section class="frrec-shelf" data-shelf="${esc(sh.id)}">` +
        `<div class="frrec-shelf-head"><h3>${esc(sh.title)}</h3>` +
        `<span class="frrec-shelf-stat">${sh.got} / ${sh.total} · ${sh.pct}%</span></div>` +
        `<div class="frrec-meter frrec-shelf-meter" aria-hidden="true"><span class="frrec-fill" style="width:${sh.pct}%"></span></div>` +
        `<ul class="frrec-grid">`;
      for (const card of sh.items) {
        const lk = card.unlocked ? '' : ' locked';
        html +=
          `<li class="frrec-card${lk}" data-record-id="${esc(card.id)}" aria-label="${esc(card.aria)}">` +
          `<div class="frrec-icon${lk}">${iconSvg(card.icon, card.unlocked)}</div>` +
          `<div class="frrec-body"><div class="frrec-title-row"><span class="frrec-title">${esc(card.title)}</span>` +
          (card.isNew ? `<span class="frrec-new">${esc(data.newLabel)}</span>` : '') +
          `</div><p class="frrec-text">${esc(card.text)}</p></div></li>`;
      }
      html += '</ul></section>';
    }
    html += '</div>';
    overlay.innerHTML = html;
  }

  function close() {
    if (!isOpen) return;
    isOpen = false;
    overlay.hidden = true;
    opts.onPause(false);
    if (opener?.isConnected) opener.focus({ preventScroll: true });
    opener = null;
  }

  function open() {
    if (isOpen) {
      close();
      return;
    }
    opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    isOpen = true;
    opts.onPause(true);
    render();
    overlay.hidden = false;
    overlay.scrollTop = 0;
    const closeBtn = overlay.querySelector('.frrec-close');
    if (closeBtn instanceof HTMLElement) closeBtn.focus({ preventScroll: true });
    if (markViewed(opts.state)) {
      saveRecords(opts.state);
      opts.onViewed();
    }
  }

  overlay.addEventListener('click', (e) => {
    const target = e.target;
    if (target === overlay || (target instanceof Element && target.closest('.frrec-close'))) {
      close();
    }
  });
  window.addEventListener('keydown', (e) => {
    if (isOpen && e.key === 'Escape') {
      e.preventDefault();
      close();
    }
  });

  return {
    open,
    close,
    refresh: () => {
      if (isOpen) render();
    },
    isOpen: () => isOpen,
  };
}
