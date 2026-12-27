// Words and pictures of the how-to-play page. The numbers come from src/line.c and src/line.h (scripts/help-check.mjs compares them).
const LINE = '#7fd6e8';
const MARK = '#8fe39a';
const BELL = '#ffd76a';
const WORDS = '#e8f1f5';
/** @param {number} x */
const post = (x) => `<path d="M${x} 32v-20" stroke="${MARK}" stroke-width="3"/>`;
/** @param {number} x */
const turn = (x) =>
  `<path d="M4 26h${x - 10}c6 0 4-14 6-14s0 14 6 14h${54 - x}" fill="none" stroke="${LINE}" stroke-width="2.5"/>`;
/** @param {string} d */
const arrow = (d) =>
  `<path d="${d}" fill="none" stroke="${BELL}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>`;

export const icons = [
  `<rect x="8" y="7" width="48" height="17" rx="4" fill="none" stroke="${WORDS}" stroke-width="2"/><path d="M14 13h36M14 18h24" stroke="${WORDS}" stroke-width="2"/><rect x="14" y="28" width="36" height="8" rx="3" fill="${BELL}"/>`,
  `${post(54)}${turn(16)}${arrow('M24 8h16M35 4l5 4-5 4')}`,
  `${post(54)}${turn(30)}<path d="M38 14h6M46 14h4" stroke="${WORDS}" stroke-width="2"/>`,
  `${post(54)}${turn(44)}${arrow('M36 6H20M25 2l-5 4 5 4')}`,
  `${turn(32)}${post(32)}<path d="M44 16a8 8 0 0 1 14 0v4H44z" fill="${BELL}"/><circle cx="51" cy="23" r="2" fill="${BELL}"/>`,
];

export const text = {
  ja: {
    goal: [
      '増水した川の夜。鎖のねじれ「turn」を、線の上の印まで運んで鐘を鳴らす。',
      '5 つの区間を運び終えると、夜が明ける。',
    ],
    first: [
      '「夜を始める」を押し、話を読んで、下の答えのボタンを押す。',
      '「→ 谷を下る」を押し続けて turn を動かし、手を離して流す。',
      '緑の印の手前で「← 谷を上る」を押してブレーキをかけ、印の上で止める。',
    ],
    loop: [
      '話を読み、答えを押す',
      'モーターを回して turn を動かす',
      '手を離し、流れに任せて電池を節約する',
      '印の手前で逆に回して止める',
      '鐘が鳴り、次の区間へ',
    ],
    controls: [
      ['谷を下る(右へ)', '→ か D を押し続ける', '「→ 谷を下る」を押し続ける'],
      ['谷を上る(左へ)', '← か A を押し続ける', '「← 谷を上る」を押し続ける'],
      ['一時停止・再開', 'スペース', '「一時停止」「再開」'],
      ['音楽を消す・流す', 'M', '右上の「♪」(横向きでは出ない)'],
    ],
    lose: [
      'ゲームオーバーは無い。うまくいかなかった回数が「失敗」に残る。',
      '電池が空になるとモーターが止まる。待てば、キットが充電してくれる。',
      '速すぎるまま印に入ると、モーターが少しの間止まる。',
      '線の端から飛び出すと、前の印から新しい turn で始める。1 つの区間に 200 より長くかかった時も同じ。',
      '何も保存しない。頁を閉じると最初からになる。',
    ],
    unique: [
      ['turn', '鎖のひとねじり。粒のように線を走る、あなたが運ぶ物。'],
      ['印', '線の途中の鐘の場所。緑の印が今の行き先。'],
      ['印に止める', '印から 1 以内で、速さの読みを 0.08 より小さくし、モーターを止めておく。'],
      ['電池', 'モーターを回すと減る。0.3 を切ると赤になる。'],
      ['自由観測', '話の無い実験の画面。押すとどう動くかを、好きなだけ試せる。'],
    ],
  },
  en: {
    goal: [
      'The river is rising. Move each turn, a twist in the chain, to its mark and ring the bell.',
      'Carry the turn through all five legs and the night ends.',
    ],
    first: [
      'Press Start the night, read the talk, then press the answer below it.',
      'Hold → Down the valley to get the turn moving, then let go and let it coast.',
      'Before the green mark, hold ← Up the valley to brake, and stop on the mark.',
    ],
    loop: [
      'Read the talk and press an answer',
      'Run the motor to move the turn',
      'Let go and coast to save the cell',
      'Run it the other way to stop at the mark',
      'The bell rings and the next leg begins',
    ],
    controls: [
      ['Down the valley (right)', 'Hold → or D', 'Hold → Down the valley'],
      ['Up the valley (left)', 'Hold ← or A', 'Hold ← Up the valley'],
      ['Pause or resume', 'Space', 'Pause or Resume'],
      ['Music on or off', 'M', '♪ at the top right (not shown sideways)'],
    ],
    lose: [
      'There is no game over. What went wrong is counted under Failures.',
      'An empty cell stops the motor. Wait, and Kit cranks some charge back in.',
      'Coming into a mark too fast jams the motor for a moment.',
      'Running off the end of the line starts a new turn from the last mark. So does taking longer than 200 on one leg.',
      'Nothing is saved. Closing the page starts the night over.',
    ],
    unique: [
      ['Turn', 'One full twist of the chain. It runs along the line like a ball, and you move it.'],
      ['Mark', 'A place on the line with a bell. The green one is where you are going.'],
      ['Holding a mark', 'Be within 1 of it, with Speed, read below 0.08 and the motor off.'],
      ['Cell', 'The battery. The motor drains it, and below 0.3 it turns red.'],
      [
        'Free observation',
        'An experiment without the story. Push the turn and watch, as long as you like.',
      ],
    ],
  },
};
