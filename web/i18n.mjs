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
    'w-eyebrow': 'A PARTICLE MADE OF A FIELD · THE FLOOD LINE',
    'w-title': 'One night. Five turns of the line.',
    'w-intro': 'The Turn Line is a mile of pendulums on a wire, the mechanical model of the sine-Gordon field. A full turn of the chain runs along it like a particle. Tonight the river is rising, and each turn you park on a mark rings that mark\'s bell.',
    'w-night': 'Start the night →',
    'w-free': 'Free observation',
    'w-collide': 'Collisions & breathers',
    'w-loading': 'Loading the field.',
    'w-ready': 'Ready · keyboard and touch controls',
    'w-failed': 'Could not load the field. Reload this page to try again.',
    'w-caption': 'Background: original concept art of an imagined laboratory. The plots are computed measurements.',
    'o-eyebrow': 'EXPERIMENT 01 / SINE-GORDON',
    'o-title': 'The travelling kink',
    'o-lead': 'One field. Two vacua. A particle between them.',
    'o-back': '← The flood line',
    'o-measure': 'Field measurements',
    'o-profile': 'Field profile',
    'o-follow': 'FOLLOWING THE KINK',
    'o-rest': '┄ rest profile',
    'o-density': '— energy density',
    'o-plot': 'Field in radians and energy density against distance from the kink. Solid cyan is the measured field; dashed grey is the rest profile; amber is energy density.',
    'o-axis': 'dimensionless distance',
    'o-position': 'POSITION IN THE SIMULATED DOMAIN',
    'o-controls': 'Experiment controls',
    'o-set': 'Set the experiment',
    'o-speed': 'Initial speed',
    'o-presets': 'Initial speed presets',
    'o-rest-speed': 'At rest',
    'o-hint-speed': 'Changing the initial speed starts a fresh observation.',
    'o-force': 'Apply a force',
    'o-hold': 'HOLD',
    'o-push-left': 'Push left',
    'o-push-right': 'Push right',
    'o-left': 'Left',
    'o-right': 'Right',
    'o-hint-push': 'Release to coast. Push against the motion to brake.',
    'o-reset': 'Reset',
    'o-hint-keys': 'Space pauses · R resets',
    'o-limit': 'Observation complete: finite-domain limit reached. Reset to observe again.',
    'o-readouts': 'Live physical quantities',
    'o-time': 'SIMULATION TIME',
    'o-time-unit': 'dimensionless t',
    'o-velocity': 'SPEED / c',
    'o-energy': 'TOTAL FIELD ENERGY',
    'o-energy-unit': 'rest kink E₀ = 8',
    'o-width': 'WIDTH / REST WIDTH',
    'o-width-unit': 'measured 2 / max |∂φ/∂x|',
    'o-resume': 'Resume',
    'o-pause': 'Pause',
    'o-complete': 'Complete',
    'o-paused': 'Paused',
    'o-observing': 'Observing',
    'o-push-r': 'pushing right · ε = {e}',
    'o-push-l': 'pushing left · ε = {e}',
    'o-coast': 'coasting · ε = 0',
    'ex-eyebrow': 'WHAT TO LOOK FOR',
    'ex-h1': 'Faster motion.',
    'ex-h2': 'A narrower field.',
    'ex-p1': 'The solid curve comes from the evolving field. The dashed curve is a stationary kink, centred on the same position. Try',
    'ex-p1b': ': the transition becomes much steeper.',
    'ex-p2': 'For a free kink, width = √(1 − v²) and E = 8 / √(1 − v²). With a force applied, the field also excites background waves; its total energy includes those waves.',
    'ex-model': 'Units are dimensionless, c = 1. Leapfrog: Δx = 0.1, Δt = 0.05. Observation stops at |x| ≥ 75 or t = 120, before boundary effects dominate. Concept art is an imagined setting; the plots are computed measurements.',
    'art-warning': 'Observatory illustration unavailable. All measurements and controls remain available.',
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
    'mute-off': '音楽なし · M で流す',
    'w-eyebrow': '場でできた粒子 · THE FLOOD LINE',
    'w-title': '一夜。線の上の 5 つの turn。',
    'w-intro': 'Turn Line は針金に並んだ 1 マイルの振り子で、sine-Gordon 場の力学の模型。鎖のひと回り(turn)が粒子のように線を伝わる。今夜は川が増水している。印の上に止めた turn が、その印の鐘を鳴らす。',
    'w-night': '夜を始める →',
    'w-free': '自由観測',
    'w-collide': '衝突とブリーザー',
    'w-loading': '場を読み込んでいる。',
    'w-ready': '準備完了 · キーボードとタッチで操作',
    'w-failed': '場を読み込めなかった。頁を読み込み直してもう一度。',
    'w-caption': '背景: 想像の実験室の独自の原画。図は計算した測定値。',
    'o-eyebrow': '実験 01 / SINE-GORDON',
    'o-title': '進むキンク',
    'o-lead': '1 つの場。2 つの真空。その間の 1 つの粒子。',
    'o-back': '← Flood Line へ',
    'o-measure': '場の測定',
    'o-profile': '場の形',
    'o-follow': 'キンクを追う',
    'o-rest': '┄ 静止の形',
    'o-density': '— エネルギー密度',
    'o-plot': 'キンクからの距離に対する場(ラジアン)とエネルギー密度。実線の水色は測った場、灰色の破線は静止の形、琥珀はエネルギー密度。',
    'o-axis': '無次元の距離',
    'o-position': '計算領域の中の位置',
    'o-controls': '実験の操作',
    'o-set': '実験を決める',
    'o-speed': '始めの速さ',
    'o-presets': '始めの速さの選択',
    'o-rest-speed': '静止',
    'o-hint-speed': '始めの速さを変えると新しい観測が始まる。',
    'o-force': '力を加える',
    'o-hold': '押し続ける',
    'o-push-left': '左へ押す',
    'o-push-right': '右へ押す',
    'o-left': '左',
    'o-right': '右',
    'o-hint-push': '離すと惰性で進む。動きと逆に押すとブレーキ。',
    'o-reset': 'リセット',
    'o-hint-keys': 'スペースで一時停止 · R でリセット',
    'o-limit': '観測が終わった: 有限の領域の端に届いた。リセットするともう一度観測できる。',
    'o-readouts': '今の物理量',
    'o-time': '計算の時間',
    'o-time-unit': '無次元の t',
    'o-velocity': '速さ / c',
    'o-energy': '場の全エネルギー',
    'o-energy-unit': '静止のキンク E₀ = 8',
    'o-width': '幅 / 静止の幅',
    'o-width-unit': '測った 2 / max |∂φ/∂x|',
    'o-resume': '再開',
    'o-pause': '一時停止',
    'o-complete': '完了',
    'o-paused': '一時停止中',
    'o-observing': '観測中',
    'o-push-r': '右へ押している · ε = {e}',
    'o-push-l': '左へ押している · ε = {e}',
    'o-coast': '惰性 · ε = 0',
    'ex-eyebrow': '見どころ',
    'ex-h1': '速く動くほど、',
    'ex-h2': '場は細くなる。',
    'ex-p1': '実線は時間とともに変わる場から描いている。破線は同じ位置を中心にした止まったキンク。',
    'ex-p1b': ' を試すと、移り変わりがずっと急になる。',
    'ex-p2': '自由なキンクでは、幅 = √(1 − v²)、E = 8 / √(1 − v²)。力を加えると場は背景の波も起こし、全エネルギーにはその波も入る。',
    'ex-model': '単位は無次元で c = 1。Leapfrog: Δx = 0.1、Δt = 0.05。端の影響が大きくなる前の |x| ≥ 75 か t = 120 で観測を止める。原画は想像の場面で、図は計算した測定値。',
    'art-warning': '観測所の挿絵を表示できない。測定と操作はすべて使える。',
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
