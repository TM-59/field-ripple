// The observatory's words in English and Japanese (#69). A key with no Japanese entry falls back to
// English, and the element is marked lang="en" so a Japanese page never announces English text as
// Japanese. Each screen moves its words here in its own child of #37 (docs/i18n.md). Nothing is stored.

/** @typedef {'en' | 'ja'} Lang */

/** @type {Record<Lang, Record<string, string>>} */
export const OBS = {
  en: {
    lang: '日本語',
    'lang-label': 'Switch the observatory to Japanese',
    home: 'Field Ripple home',
    edition: '01 / FIELD OBSERVATORY',
    mute: 'Mute music',
    play: 'Play music',
    'mute-on': 'Music on · M mutes',
    'mute-off': 'Music off · M plays',
    'foot-name': 'FIELD RIPPLE / A SCALAR FIELD EXPERIMENT',
    'foot-note': 'NO SAVES · NO EXTERNAL REQUESTS',
    'burst-held': 'LEG {n} / 5 HELD',
    'burst-bell': 'ON THE MARK · THE BELL RINGS',
    'res-leg': 'Leg {n} / 5 held',
    'res-dawn': '5 / 5 legs carried · first light',
    'res-reached': 'Reached leg {n} / 5',
    'res-cell': 'Cell left',
    'res-fails': 'Failures',
    'res-red': 'In the red',
    'res-clock': 'Night clock',
    'gauge-legend':
      '◔ Corner gauge: cell (outer ring, red line) · distance to the mark (inner, green within the arm) · speed as read (centre) · legs',
  },
  ja: {
    lang: 'English',
    'lang-label': '観測所を英語に切り替える',
    home: 'Field Ripple のはじめへ',
    edition: '01 / 場の観測所',
    mute: '音楽を消す',
    play: '音楽を流す',
    'mute-on': '音楽あり · M で消す',
    'mute-off': '音楽なし · M で流す',
    'foot-name': 'FIELD RIPPLE / スカラー場の実験',
    'foot-note': '保存なし · 外への通信なし',
    'burst-held': '区間 {n} / 5 達成',
    'burst-bell': '印に止めた · 鐘が鳴る',
    'res-leg': '区間 {n} / 5 達成',
    'res-dawn': '5 / 5 区間を運んだ · 夜明け',
    'res-reached': '区間 {n} / 5 に到達',
    'res-cell': '残りの電池',
    'res-fails': '失敗',
    'res-red': '赤の時間',
    'res-clock': '夜の時計',
    'gauge-legend':
      '◔ 隅の計器: 電池(外の輪・赤の線)· 印までの近さ(内の輪、腕の届く内で緑)· 針の読みの速さ(中央)· 区間',
  },
};

/** @type {Lang} */
let current = 'en';
/** @type {((lang: Lang) => void)[]} */
const listeners = [];

export const getLang = () => current;

/**
 * The word for `key` in the current language, or the English word when it has no translation yet.
 * @param {string} key
 */
export function obs(key) {
  return OBS[current][key] ?? OBS.en[key] ?? key;
}

/**
 * Whether `key` has its own word in the current language (false: the English fallback is shown).
 * @param {string} key
 */
export const translated = (key) => key in OBS[current];

/**
 * Runs `listener` after every language switch (screens that write their own words redraw them).
 * @param {(lang: Lang) => void} listener
 */
export function onLang(listener) {
  listeners.push(listener);
}

/**
 * Marks `el` lang="en" while the page is Japanese and `english` says its words are still English.
 * @param {HTMLElement} el
 * @param {boolean} english
 */
export function fallback(el, english) {
  // A translated element inside a section still marked English names its own language.
  if (current === 'en') el.removeAttribute('lang');
  else el.lang = english ? 'en' : current;
}

/**
 * Words every [data-i18n] element; [data-i18n-aria] sets aria-label. Sections that wait for their own
 * child Issue carry [data-i18n-fallback] and are marked lang="en" while the page is Japanese.
 * @param {ParentNode} root
 */
function paint(root) {
  for (const el of root.querySelectorAll('[data-i18n]')) {
    if (!(el instanceof HTMLElement)) continue;
    const key = el.dataset.i18n ?? '';
    el.textContent = obs(key);
    fallback(el, !translated(key));
  }
  for (const el of root.querySelectorAll('[data-i18n-aria]')) {
    if (el instanceof HTMLElement) el.setAttribute('aria-label', obs(el.dataset.i18nAria ?? ''));
  }
  for (const el of root.querySelectorAll('[data-i18n-alt]')) {
    if (el instanceof HTMLImageElement) el.alt = obs(el.dataset.i18nAlt ?? '');
  }
  for (const el of root.querySelectorAll('[data-i18n-fallback]'))
    if (el instanceof HTMLElement) fallback(el, true);
}

/**
 * Writes the word for `key` into `el` and marks its language (dynamic words of the screens).
 * @param {HTMLElement} el
 * @param {string} key
 * @param {Record<string, string>} [values] each {name} replaced by its value
 */
export function say(el, key, values = {}) {
  const words = obs(key).replace(/\{(\w+)\}/g, (whole, name) => values[name] ?? whole);
  if (el.textContent !== words) el.textContent = words;
  fallback(el, !translated(key));
}

/**
 * Switches the observatory to `lang`: html lang, the dictionary words, the fallback marks, then the
 * listeners. Nothing is stored: a reload starts from the ?lang= of the address.
 * @param {Lang} lang
 */
export function setLang(lang) {
  current = lang;
  document.documentElement.lang = lang;
  paint(document);
  for (const listener of listeners) listener(lang);
}

/** The language a page starts in: ?lang=ja, otherwise English. */
export const startLang = () =>
  /** @type {Lang} */ (new URLSearchParams(location.search).get('lang') === 'ja' ? 'ja' : 'en');
