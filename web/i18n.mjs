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
    'w-eyebrow': 'A PARTICLE MADE OF A FIELD · THE FLOOD LINE',
    'w-title': 'One night. Five turns of the line.',
    'w-intro':
      "The Turn Line is a mile of pendulums on a wire, the mechanical model of the sine-Gordon field. A full turn of the chain runs along it like a particle. Tonight the river is rising, and each turn you park on a mark rings that mark's bell.",
    'w-night': 'Start the night →',
    'w-free': 'Free observation',
    'w-collide': 'Collisions & breathers',
    'w-loading': 'Loading the field.',
    'w-ready': 'Ready · keyboard and touch controls',
    'w-failed': 'Could not load the field. Reload this page to try again.',
    'w-caption':
      'Background: original concept art of an imagined laboratory. The plots are computed measurements.',
    'o-eyebrow': 'EXPERIMENT 01 / SINE-GORDON',
    'o-title': 'The travelling kink',
    'o-lead': 'One field. Two vacua. A particle between them.',
    'o-back': '← The flood line',
    'o-measure': 'Field measurements',
    'o-profile': 'Field profile',
    'o-follow': 'FOLLOWING THE KINK',
    'o-rest': '┄ rest profile',
    'o-density': '— energy density',
    'o-plot':
      'Field in radians and energy density against distance from the kink. Solid cyan is the measured field; dashed grey is the rest profile; amber is energy density.',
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
    'ex-p1':
      'The solid curve comes from the evolving field. The dashed curve is a stationary kink, centred on the same position. Try',
    'ex-p1b': ': the transition becomes much steeper.',
    'ex-p2':
      'For a free kink, width = √(1 − v²) and E = 8 / √(1 − v²). With a force applied, the field also excites background waves; its total energy includes those waves.',
    'ex-model':
      'Units are dimensionless, c = 1. Leapfrog: Δx = 0.1, Δt = 0.05. Observation stops at |x| ≥ 75 or t = 120, before boundary effects dominate. Concept art is an imagined setting; the plots are computed measurements.',
    'art-warning':
      'Observatory illustration unavailable. All measurements and controls remain available.',
    'l-plot':
      'The Flood Line. Top: the field around the turn, phi in radians and energy density. Bottom: the whole line with its marks, the next mark in green and the turn as a cyan dot.',
    'l-motor-set': 'Winding motor',
    'l-up-aria': 'Hold to run the motor up the valley',
    'l-down-aria': 'Hold to run the motor down the valley',
    'l-up': 'Up the valley',
    'l-down': 'Down the valley',
    'l-cell': 'Cell',
    'l-speed': 'Speed, read',
    'l-remaining': 'To the mark',
    'l-motor': 'Motor',
    'l-clock': 'Night clock',
    'l-red': 'In the red',
    'l-lost': 'Failures',
    'l-restart': 'Restart the night',
    'l-leave': 'Leave',
    'l-pause': 'Pause',
    'l-resume': 'Resume',
    'l-over': 'Night over',
    'l-help':
      'Hold ← / → (or A / D). Space pauses. Units: c = 1; the solver is the same C as the observatory.',
    'l-title': 'The Flood Line',
    'l-title-over': 'The night is over',
    'leg-1': 'LEG 1 / 5 · TO THE WEIR',
    'leg-2': 'LEG 2 / 5 · TO THE BELL',
    'leg-3': 'LEG 3 / 5 · BACK TO THE GORGE',
    'leg-4': 'LEG 4 / 5 · THE WATER IN THE HUT',
    'leg-5': 'LEG 5 / 5 · UP TO THE DAM ROAD',
    'leg-dawn': 'FIRST LIGHT',
    'goal-over': 'The night is over.',
    'goal-drift': 'Motor stopped. Wait for the winding drum or catch arm to be ready.',
    'goal-church':
      'The church bell is ringing and the sexton is cranking. Keep the motor off: {h} of {n} t.',
    'goal-ford-ring': 'The ford bell is ringing. Keep the motor off: {h} of {n} t.',
    'goal-ford':
      'Bring the turn onto the ford bell and let it stand still. The arm is low: come in slowly.',
    'goal-mark': 'Bring the turn to the {mark} mark and let it stand still.',
    'motor-stop': 'stopped',
    'motor-down': '{p} % down',
    'motor-up': '{p} % up',
    'banner-1': 'MARK HELD · THE BELL RINGS',
    'banner-2': 'TURN LOST · ADA WINDS A FRESH ONE',
    'banner-3': 'CELL DRY · KIT IS CRANKING',
    'banner-4': 'ARM STRUCK · THE MOTOR JAMMED',
    'mark-label': '{mark} MARK',
    'mark-weir': 'WEIR',
    'mark-mill': 'MILL',
    'mark-church': 'CHURCH',
    'mark-gorge': 'GORGE',
    'mark-siren': 'SIREN',
    'mark-ford': 'FORD',
    'mark-dam': 'DAM ROAD',
    'mark-any': 'NEXT',
    'mark-weir-low': 'weir',
    'mark-mill-low': 'mill',
    'mark-church-low': 'church',
    'mark-gorge-low': 'gorge',
    'mark-siren-low': 'siren',
    'mark-ford-low': 'ford',
    'mark-dam-low': 'dam road',
    'mark-any-low': 'next',
    'c-density': 'energy density',
    'c-water': 'WATER LINE',
    'c-dam': '← UP TO THE DAM',
    'c-lowfield': 'LOWFIELD →',
    'foot-name': 'FIELD RIPPLE / A SCALAR FIELD EXPERIMENT',
    'foot-note': 'NO SAVES · NO EXTERNAL REQUESTS',
    'coach-skip': 'Skip',
    howto: 'How to play',
    'howto-title': 'Step-by-step cards',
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
    'burst-held': 'LEG {n} / 5 HELD',
    'burst-bell': 'ON THE MARK · THE BELL RINGS',
    'sc-next': 'Next',
    'sc-skip': 'Skip to the end',
    'sc-log': 'Log',
    'sc-log-close': 'Close the log',
    'sc-wire': 'on the voice wire',
    'sc-note': 'How it works',
    'res-leg': 'Leg {n} / 5 held',
    'res-dawn': '5 / 5 legs carried · first light',
    'res-reached': 'Reached leg {n} / 5',
    'res-cell': 'Cell left',
    'res-fails': 'Failures',
    'res-red': 'In the red',
    'res-clock': 'Night clock',
    'gauge-legend':
      '◔ Corner gauge: cell (outer ring, red line) · distance to the mark (inner, green within the arm) · speed as read (centre) · legs',
    'rec-btn': 'Records {pct}%',
    'rec-title': 'Records',
    'rec-close': 'Close',
    'rec-new': 'NEW',
    'rec-locked-aria': 'Locked: {hint}',
    'rec-unlocked-aria': '{title}: {desc}',
    'rec-shelf-scenes': 'Scenes Read',
    'rec-shelf-endings': 'Endings Reached',
    'rec-shelf-routes': 'Night Paths',
    'rec-shelf-feats': 'Field & Line Feats',
    'rec-scene.hut-title': 'The relay hut, ten at night',
    'rec-scene.hut-desc': 'Ada winds the last charge past the red line and sets the rule.',
    'rec-scene.hut-hint': 'Begin the night on the Flood Line.',
    'rec-scene.stones-title': 'Two bells',
    'rec-scene.stones-desc': 'The river reaches the second stone and two spans lie ahead.',
    'rec-scene.stones-hint': 'Reach the end of the first leg.',
    'rec-scene.bell-title': 'The bell',
    'rec-scene.bell-desc': 'The low road turns up the hill and Kit gives her board cell.',
    'rec-scene.bell-hint': 'Finish the leg after the first fork.',
    'rec-scene.spill-title': 'The spillway',
    'rec-scene.spill-desc': 'The spillway goes over a month early as the rain keeps falling.',
    'rec-scene.spill-hint': 'Advance the story to learn more.',
    'rec-scene.ford-title': "One o'clock",
    'rec-scene.ford-desc': 'Two urgent calls compete in the dark: the low crossing or the hill.',
    'rec-scene.ford-hint': 'Advance the story to learn more.',
    'rec-scene.cut-title': 'The lower posts',
    'rec-scene.cut-desc': 'The lower posts give way and the voice wire hums in silence.',
    'rec-scene.cut-hint': 'Advance the story to learn more.',
    'rec-scene.dawn-title': 'First light',
    'rec-scene.dawn-desc': 'Five in the morning, and Ada walks down the dam road with her crank.',
    'rec-scene.dawn-hint': 'See the night through to its close.',
    'rec-ending.ford-title': 'The bell in the water',
    'rec-ending.ford-desc': 'Mr Hale hears the submerged bell and turns back before the ford.',
    'rec-ending.ford-hint': 'Finish the night along one branch of the late choice.',
    'rec-ending.siren-title': 'The town on the hill',
    'rec-ending.siren-desc':
      'The hill siren keeps the town safe and the bus arrives by the quarry road.',
    'rec-ending.siren-hint': 'Finish the night along the other branch of the late choice.',
    'rec-route.mill-title': 'Short span to the mill',
    'rec-route.mill-desc': 'Chose the shorter mill bell span on the second leg.',
    'rec-route.mill-hint': 'Pick the shorter span at the first fork.',
    'rec-route.church-title': 'Long span to the church',
    'rec-route.church-desc': 'Chose the longer church bell span and received the sexton crank.',
    'rec-route.church-hint': 'Pick the longer span at the first fork.',
    'rec-feat.first_leg-title': 'First mark held',
    'rec-feat.first_leg-desc': 'Parked the opening turn cleanly on the weir mark.',
    'rec-feat.first_leg-hint': 'Hold the first turn on the opening mark.',
    'rec-feat.clean_night-title': 'No turns lost',
    'rec-feat.clean_night-desc': 'Completed all five legs of the night with zero failures.',
    'rec-feat.clean_night-hint': 'Reach the end of the night with zero failures.',
    'rec-feat.contraction-title': 'Steep kink at 0.9 c',
    'rec-feat.contraction-desc': 'Measured Lorentz contraction of a fast kink in Free observation.',
    'rec-feat.contraction-hint': 'Observe a fast kink (0.9 c) in Free observation.',
    'rec-feat.collision-title': 'Pair collision',
    'rec-feat.collision-desc':
      'Watched a kink and antikink pass through each other with a phase shift.',
    'rec-feat.collision-hint': 'Run two solitons in the second lab.',
    'rec-feat.breather-title': 'Bound breather',
    'rec-feat.breather-desc': 'Observed a bound soliton pair oscillating below threshold.',
    'rec-feat.breather-hint': 'Run the oscillating mode in the second lab.',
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
    'w-eyebrow': '場でできた粒子 · THE FLOOD LINE',
    'w-title': '一夜。線の上の 5 つの turn。',
    'w-intro':
      'Turn Line は針金に並んだ 1 マイルの振り子で、sine-Gordon 場の力学の模型。鎖のひと回り(turn)が粒子のように線を伝わる。今夜は川が増水している。印の上に止めた turn が、その印の鐘を鳴らす。',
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
    'o-plot':
      'キンクからの距離に対する場(ラジアン)とエネルギー密度。実線の水色は測った場、灰色の破線は静止の形、琥珀はエネルギー密度。',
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
    'ex-p2':
      '自由なキンクでは、幅 = √(1 − v²)、E = 8 / √(1 − v²)。力を加えると場は背景の波も起こし、全エネルギーにはその波も入る。',
    'ex-model':
      '単位は無次元で c = 1。Leapfrog: Δx = 0.1、Δt = 0.05。端の影響が大きくなる前の |x| ≥ 75 か t = 120 で観測を止める。原画は想像の場面で、図は計算した測定値。',
    'art-warning': '観測所の挿絵を表示できない。測定と操作はすべて使える。',
    'l-plot':
      'The Flood Line。上: turn のまわりの場(φ のラジアンとエネルギー密度)。下: 印のある線の全体、次の印は緑、turn は水色の点。',
    'l-motor-set': '巻き上げのモーター',
    'l-up-aria': '押し続けてモーターを谷の上へ回す',
    'l-down-aria': '押し続けてモーターを谷の下へ回す',
    'l-up': '谷を上る',
    'l-down': '谷を下る',
    'l-cell': '電池',
    'l-speed': '速さの読み',
    'l-remaining': '印まで',
    'l-motor': 'モーター',
    'l-clock': '夜の時計',
    'l-red': '赤の時間',
    'l-lost': '失敗',
    'l-restart': '夜をやり直す',
    'l-leave': '出る',
    'l-pause': '一時停止',
    'l-resume': '再開',
    'l-over': '夜の終わり',
    'l-help':
      '← / →(または A / D)を押し続ける。スペースで一時停止。単位: c = 1。計算は観測所と同じ C。',
    'l-title': 'The Flood Line',
    'l-title-over': '夜が終わった',
    'leg-1': '区間 1 / 5 · 堰へ',
    'leg-2': '区間 2 / 5 · 鐘へ',
    'leg-3': '区間 3 / 5 · 峡谷へ戻る',
    'leg-4': '区間 4 / 5 · 小屋に水',
    'leg-5': '区間 5 / 5 · ダム道へ上る',
    'leg-dawn': '夜明け',
    'goal-over': '夜が終わった。',
    'goal-drift': 'モーターが止まった。巻き上げのドラムか受けの腕が戻るまで待つ。',
    'goal-church':
      '教会の鐘が鳴り、堂守がクランクを回している。モーターを止めたまま: {h} / {n} t。',
    'goal-ford-ring': '浅瀬の鐘が鳴っている。モーターを止めたまま: {h} / {n} t。',
    'goal-ford': 'turn を浅瀬の鐘に乗せて止める。腕は低い: ゆっくり入る。',
    'goal-mark': 'turn を{mark}の印まで運び、止める。',
    'motor-stop': '停止',
    'motor-down': '{p} % 下へ',
    'motor-up': '{p} % 上へ',
    'banner-1': '印に止めた · 鐘が鳴る',
    'banner-2': 'turn を失った · エイダが新しく巻く',
    'banner-3': '電池切れ · キットがクランクを回す',
    'banner-4': '腕に当たった · モーターが詰まった',
    'mark-label': '{mark}の印',
    'mark-weir': '堰',
    'mark-mill': '水車小屋',
    'mark-church': '教会',
    'mark-gorge': '峡谷',
    'mark-siren': 'サイレン',
    'mark-ford': '浅瀬',
    'mark-dam': 'ダム道',
    'mark-any': '次',
    'mark-weir-low': '堰',
    'mark-mill-low': '水車小屋',
    'mark-church-low': '教会',
    'mark-gorge-low': '峡谷',
    'mark-siren-low': 'サイレン',
    'mark-ford-low': '浅瀬',
    'mark-dam-low': 'ダム道',
    'mark-any-low': '次',
    'c-density': 'エネルギー密度',
    'c-water': '水位の線',
    'c-dam': '← ダムへ上る',
    'c-lowfield': '低地 →',
    'foot-name': 'FIELD RIPPLE / スカラー場の実験',
    'foot-note': '保存なし · 外への通信なし',
    'coach-skip': '飛ばす',
    howto: '遊び方',
    'howto-title': '手順の札',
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
    'burst-held': '区間 {n} / 5 達成',
    'burst-bell': '印に止めた · 鐘が鳴る',
    'sc-next': '次へ',
    'sc-skip': '最後まで飛ばす',
    'sc-log': '履歴',
    'sc-log-close': '履歴を閉じる',
    'sc-wire': '通話線の声',
    'sc-note': 'しくみ',
    'res-leg': '区間 {n} / 5 達成',
    'res-dawn': '5 / 5 区間を運んだ · 夜明け',
    'res-reached': '区間 {n} / 5 に到達',
    'res-cell': '残りの電池',
    'res-fails': '失敗',
    'res-red': '赤の時間',
    'res-clock': '夜の時計',
    'gauge-legend':
      '◔ 隅の計器: 電池(外の輪・赤の線)· 印までの近さ(内の輪、腕の届く内で緑)· 針の読みの速さ(中央)· 区間',
    'rec-btn': '記録 {pct}%',
    'rec-title': '記録',
    'rec-close': '閉じる',
    'rec-new': '新',
    'rec-locked-aria': 'まだ: {hint}',
    'rec-unlocked-aria': '{title}: {desc}',
    'rec-shelf-scenes': '読んだ場面',
    'rec-shelf-endings': '着いた結末',
    'rec-shelf-routes': '夜の分かれ道',
    'rec-shelf-feats': '腕前と観測',
    'rec-scene.hut-title': '中継小屋、夜の十時',
    'rec-scene.hut-desc': 'エイダが最後の電池を赤の線まで巻き、線の一つの決まりを渡す。',
    'rec-scene.hut-hint': '増水の線で夜を始める。',
    'rec-scene.stones-title': '二つの鐘',
    'rec-scene.stones-desc': '川が二つ目の石に届き、二つの鐘のどちらかを選ぶ。',
    'rec-scene.stones-hint': '最初の区間を最後まで運ぶ。',
    'rec-scene.bell-title': '鐘が鳴る',
    'rec-scene.bell-desc': '下の道が丘へ向きを変え、キットが自分の盤の電池を渡す。',
    'rec-scene.bell-hint': '最初の分岐の先の区間を終える。',
    'rec-scene.spill-title': '越流',
    'rec-scene.spill-desc': '雨の中、余水吐が一か月早く越える。',
    'rec-scene.spill-hint': '物語を進めると分かる。',
    'rec-scene.ford-title': '午前一時',
    'rec-scene.ford-desc': '暗い川辺で、二つの急ぎの知らせが重なる。',
    'rec-scene.ford-hint': '物語を進めると分かる。',
    'rec-scene.cut-title': '下の柱',
    'rec-scene.cut-desc': '下の柱が次々に倒れ、通話の線だけが残る。',
    'rec-scene.cut-hint': '物語を進めると分かる。',
    'rec-scene.dawn-title': '夜明け',
    'rec-scene.dawn-desc': '朝五時、エイダがクランクを背負ってダムの道を下りてくる。',
    'rec-scene.dawn-hint': '夜を最後まで見届ける。',
    'rec-ending.ford-title': '水の中の鐘',
    'rec-ending.ford-desc': 'ヘイルさんが水の下の鐘を聞き、洗い越しの手前で引き返す。',
    'rec-ending.ford-hint': '遅い時間の分岐で片方の道を選び終える。',
    'rec-ending.siren-title': '丘の上の町',
    'rec-ending.siren-desc': '丘のサイレンで町が避難し、バスは石切り場の道から戻る。',
    'rec-ending.siren-hint': '遅い時間の分岐でもう片方の道を選び終える。',
    'rec-route.mill-title': '水車小屋への短い区間',
    'rec-route.mill-desc': '二区間目で短い水車小屋の鐘を選んだ。',
    'rec-route.mill-hint': '最初の分岐で短い区間を選ぶ。',
    'rec-route.church-title': '教会への長い区間',
    'rec-route.church-desc': '二区間目で長い教会の鐘を選び、寺男のクランクを受けた。',
    'rec-route.church-hint': '最初の分岐で長い区間を選ぶ。',
    'rec-feat.first_leg-title': '最初の印を保持',
    'rec-feat.first_leg-desc': '最初の turn を堰の印に静かに止めた。',
    'rec-feat.first_leg-hint': '最初の turn を印に止める。',
    'rec-feat.clean_night-title': '失敗ゼロの夜',
    'rec-feat.clean_night-desc': '一度も turn を失わず五つの区間を運び切った。',
    'rec-feat.clean_night-hint': '失敗 0 回のまま夜の終わりまで届く。',
    'rec-feat.contraction-title': '0.9 c の急なキンク',
    'rec-feat.contraction-desc': '自由観測で高速なキンクのローレンツ収縮を測った。',
    'rec-feat.contraction-hint': '自由観測で速いキンク(0.9 c)を観測する。',
    'rec-feat.collision-title': '対の衝突',
    'rec-feat.collision-desc': 'キンクと反キンクが位相ずれを残して通り抜けるのを観測した。',
    'rec-feat.collision-hint': '第二実験で二つのソリトンを走らせる。',
    'rec-feat.breather-title': '束縛ブリーザー',
    'rec-feat.breather-desc': 'しきい値以下で振動し続ける束縛対を観測した。',
    'rec-feat.breather-hint': '第二実験で振動モードを走らせる。',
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
