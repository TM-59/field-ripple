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
    'k-eyebrow': 'EXPERIMENT 02 / TWO SOLITONS',
    'k-title': 'Collisions and breathers',
    'k-lead':
      'A kink and an antikink meet and pass straight through each other, coming out a little ahead. Slow them below the threshold and they never part: a breather. Every curve is the same C solver, drawn next to the exact solution.',
    'k-now': 'Field now',
    'k-solver': '— φ (solver)',
    'k-exact': '┄ exact formula',
    'k-density': '— energy density',
    'k-plot':
      'The field phi in radians from x = -30 to 30: the solver as a solid line, the exact solution dashed, and the energy density below.',
    'k-map': 'Space-time map',
    'k-map-axes': 'x across · t down',
    'k-map-aria':
      'Space-time map of phi: x from -30 to 30 across, time running down. Blue is phi near minus two pi, amber near plus two pi.',
    'k-controls': 'Collision controls',
    'k-set': 'Set the experiment',
    'k-what': 'What to run',
    'k-pair': 'Collide a pair',
    'k-breather': 'Breather',
    'k-presets': 'Presets',
    'k-reset': 'Reset',
    'k-note': 'Changing the slider starts a fresh run from the exact solution.',
    'k-readouts': 'Collision measurements',
    'k-energy': 'ENERGY',
    'k-momentum': 'MOMENTUM',
    'k-momentum-theory': 'theory 0 (symmetric)',
    'k-gap': 'LARGEST GAP TO EXACT',
    'k-gap-unit': 'rad, whole grid so far',
    'k-model':
      "Units are dimensionless, c = 1; grid Δx = 0.1, Δt = 0.05. The shift is fitted from the centres (|φ| = π) while they are at least 16 apart; ω from the zero crossings of φ(0, t). The gap to the exact formula is the grid's own error: about 0.1 rad at v = 0.5 and four times smaller on a grid twice as fine. See the theory handbook, page 6.",
    'k-energy-pair': 'theory 16γ = {e}',
    'k-energy-breather': 'theory 16√(1−ω²) = {e}',
    'k-shift': 'SHIFT, MEASURED',
    'k-after': 'after the run',
    'k-shift-theory': 'theory 2√(1−v²) ln(1/v) = {s}',
    'k-omega': 'ω, MEASURED',
    'k-omega-theory': 'set ω = {w}; widest gap {g} (theory {t})',
    'k-again': 'Run again',
    'k-pause': 'Pause',
    'k-run': 'Run',
    'k-param-v': 'Speed of each, v',
    'k-param-w': 'Angular frequency, ω',
    'mute-off': 'Music off · M plays',
    'foot-name': 'FIELD RIPPLE / A SCALAR FIELD EXPERIMENT',
    'foot-note': 'NO SAVES · NO EXTERNAL REQUESTS',
  },
  ja: {
    lang: 'English',
    'lang-label': '観測所を英語に切り替える',
    home: 'Field Ripple のはじめへ',
    edition: '01 / 場の観測所',
    mute: '音楽を消す',
    play: '音楽を流す',
    'mute-on': '音楽あり · M で消す',
    'k-eyebrow': '実験 02 / 2 つのソリトン',
    'k-title': '衝突とブリーザー',
    'k-lead':
      'キンクと反キンクが出会い、互いをまっすぐ通り抜けて、少し先へ進んで出てくる。しきいより遅くすると二つは離れない: ブリーザー。どの曲線も同じ C の計算で、厳密解と並べて描いている。',
    'k-now': '今の場',
    'k-solver': '— φ(計算)',
    'k-exact': '┄ 厳密解',
    'k-density': '— エネルギー密度',
    'k-plot':
      'x = −30 から 30 までの場 φ(ラジアン): 計算は実線、厳密解は破線、下はエネルギー密度。',
    'k-map': '時空の地図',
    'k-map-axes': '横が x · 下へ t',
    'k-map-aria':
      'φ の時空の地図: 横は x = −30 から 30、時間は下へ進む。青は φ が −2π に近く、琥珀は +2π に近い。',
    'k-controls': '衝突の操作',
    'k-set': '実験を決める',
    'k-what': '走らせる物',
    'k-pair': '2 つをぶつける',
    'k-breather': 'ブリーザー',
    'k-presets': '選択',
    'k-reset': 'リセット',
    'k-note': 'スライダーを動かすと、厳密解から新しい走りが始まる。',
    'k-readouts': '衝突の測定',
    'k-energy': 'エネルギー',
    'k-momentum': '運動量',
    'k-momentum-theory': '理論 0(左右対称)',
    'k-gap': '厳密解との最大のずれ',
    'k-gap-unit': 'rad、ここまでの格子全体',
    'k-model':
      '単位は無次元で c = 1。格子 Δx = 0.1、Δt = 0.05。ずれは中心(|φ| = π)が 16 以上離れている間に当てはめ、ω は φ(0, t) のゼロ交差から測る。厳密解とのずれは格子そのものの誤差: v = 0.5 で約 0.1 rad、格子を倍細かくすると 4 分の 1。理論の手引きの第 6 頁を参照。',
    'k-energy-pair': '理論 16γ = {e}',
    'k-energy-breather': '理論 16√(1−ω²) = {e}',
    'k-shift': 'ずれ(測定)',
    'k-after': '走りの後',
    'k-shift-theory': '理論 2√(1−v²) ln(1/v) = {s}',
    'k-omega': 'ω(測定)',
    'k-omega-theory': '設定 ω = {w}・最大の間隔 {g}(理論 {t})',
    'k-again': 'もう一度',
    'k-pause': '一時停止',
    'k-run': '走らせる',
    'k-param-v': 'それぞれの速さ v',
    'k-param-w': '角振動数 ω',
    'mute-off': '音楽なし · M で流す',
    'foot-name': 'FIELD RIPPLE / スカラー場の実験',
    'foot-note': '保存なし · 外への通信なし',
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
