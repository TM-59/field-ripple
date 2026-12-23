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
    'coach-skip': 'Skip',
    howto: 'How to play',
    'howto-title': 'How to play',
    'howto-lead':
      'Every walk-through, to read again. Practise again runs its cards once more the next time you open that screen. Nothing is saved.',
    'howto-close': 'Close',
    'howto-read': 'read in this tab',
    'howto-unread': 'not read yet',
    'howto-practise': 'Practise again',
    'lesson-free': 'Free observation',
    'lesson-night': 'The Flood Line',
    'lesson-collide': 'Collisions and breathers',
    'co-k-run':
      'Run: a kink and an antikink meet and pass straight through each other. The shift is measured after the run, next to the theory.',
    'co-k-preset':
      'Pick another speed: each preset restarts from the exact solution. Slower pairs come out further ahead.',
    'co-k-breather':
      'Breather: below the threshold the pair never parts and breathes at ω, measured from the zero crossings of φ(0, t).',
    'co-k-gap':
      "Run the breather. The largest gap to exact is the grid's own error (about 0.1 rad at v = 0.5), not new physics.",
    'co-free-preset':
      'Pick a starting speed (0.6 c): the field restarts from the exact moving kink, narrower by √(1 − v²).',
    'co-free-pause':
      'Resume to run the field, Pause to freeze it and read t, the velocity in c, the energy E and the width.',
    'co-free-reset': 'Reset returns the field to the chosen start at t = 0.',
    'co-free-right':
      'Hold → (or D): a constant push ε tilts the field and the kink speeds up. Let go and it coasts.',
    'co-free-left':
      'Hold ← (or A): the push reverses and brakes the kink. The curves are the C solver, not a drawing.',
    'co-night-down':
      'Hold → Down the valley. The motor takes 2π t to wind up, so the turn starts slowly.',
    'co-night-coast':
      'Let go. The motor winds down just as slowly, then the turn coasts on by itself.',
    'co-night-brake': 'Hold ← Up the valley to brake before the green mark. Watch Speed, read.',
    'co-night-park':
      'Stand the turn on the mark with the motor off: the arm takes a turn within 1.0 that reads slower than 0.08.',
    'tell-close': 'The night waits here. Press an answer to close the scene and carry on.',
    'tell-choice':
      'A choice. Nothing moves until you press one; the note says what each changes (the cell, the mark or the needle).',
    'tell-red': 'The cell is in the red. Every push costs charge; coast where you can.',
    'tell-wobble':
      'Nobody reads the far end now: Speed, read wobbles around the true speed. The corner gauge shows the distance to the mark, which does not wobble.',
    'tell-lost':
      'A turn was lost. Ada winds a fresh one at your last mark and tops the cell up; it counts as a failure.',
    'tell-dry': 'The cell ran dry. Wait while the drum or the crank brings it back.',
    'tell-knock': 'Too fast at the arm: it jammed the motor. Come in slowly.',
    'tell-leak': 'The wet cell leaks charge every t, running or not. Waiting costs charge too.',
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
    'coach-skip': '飛ばす',
    howto: '遊び方',
    'howto-title': '遊び方',
    'howto-lead':
      '導入の札をいつでも読み返せる。「もう一度練習」で、次にその画面を開いた時に札がもう一度出る。何も保存しない。',
    'howto-close': '閉じる',
    'howto-read': 'このタブで読んだ',
    'howto-unread': 'まだ読んでいない',
    'howto-practise': 'もう一度練習',
    'lesson-free': '自由観測',
    'lesson-night': 'The Flood Line',
    'lesson-collide': '衝突とブリーザー',
    'co-k-run':
      '「走らせる」: キンクと反キンクが出会い、互いをまっすぐ通り抜ける。ずれは走りの後に理論と並べて測る。',
    'co-k-preset':
      '別の速さを選ぶ: どの選択も厳密解から始め直す。遅い組ほど先へ大きくずれて出てくる。',
    'co-k-breather':
      'ブリーザー: しきいより遅いと二つは離れず、ω で呼吸する。ω は φ(0, t) のゼロ交差から測る。',
    'co-k-gap':
      'ブリーザーを走らせる。厳密解との最大のずれは格子そのものの誤差(v = 0.5 で約 0.1 rad)で、新しい物理ではない。',
    'co-free-preset':
      '始めの速さ(0.6 c)を選ぶ。場は動いているキンクのぴったりの形から始まり、幅は √(1 − v²) だけ縮む。',
    'co-free-pause':
      '「再開」で場を進め、「一時停止」で止めて t・速さ(c)・エネルギー E・幅を読む。',
    'co-free-reset': '「リセット」で選んだ始めの形の t = 0 に戻る。',
    'co-free-right':
      '→(または D)を押し続ける。一定の押し ε が場を傾け、キンクが速くなる。離すと惰性で進む。',
    'co-free-left':
      '←(または A)を押し続ける。押しが逆になりキンクが減速する。曲線は C の計算で、絵ではない。',
    'co-night-down':
      '→ 谷を下る を押し続ける。モーターは回り始めに 2π t かかるので、turn はゆっくり動き出す。',
    'co-night-coast': '離す。モーターは同じくゆっくり止まり、その後 turn は自分で惰性で進む。',
    'co-night-brake': '緑の印の手前で ← 谷を上る を押し続けてブレーキ。速さの読みを見る。',
    'co-night-park':
      'モーターを止めて turn を印の上に立たせる。腕は 1.0 以内で読みが 0.08 より遅い turn を受け取る。',
    'tell-close': '夜はここで待っている。答えを押すと場面が閉じて続きへ進む。',
    'tell-choice':
      '選択。押すまで何も動かない。注記にそれぞれで変わる物(電池・印・針)が書いてある。',
    'tell-red': '電池が赤。押すたびに電池を使う。惰性で進めるところは惰性で。',
    'tell-wobble':
      'もう向こう端で読む人がいない。速さの読みは本当の速さのまわりで揺れる。隅の計器の印までの近さは揺れない。',
    'tell-lost': 'turn を失った。エイダが最後の印で新しい turn を巻き、電池を足す。失敗に数える。',
    'tell-dry': '電池が切れた。ドラムかクランクが戻すまで待つ。',
    'tell-knock': '腕に速すぎた。モーターが詰まった。ゆっくり入る。',
    'tell-leak': '濡れた電池は回していなくても t ごとに漏れる。待つのにも電池を使う。',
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
