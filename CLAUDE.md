# field-ripple

C11 + libm の sine-Gordon 場の実験。`src/field.c` が物理計算の正典。
端末版・CSV/SVG・GIF は維持し、ブラウザー版も同じ C を Emscripten で実行する。
数値グラフを装飾画像で代用しない。単位は c=1 の無次元量として明示する。

## 検査

- `make test`: 物理・GIF・ブラウザー用 C アダプター・物語の層(`test_line`)の検査と、`story_bench --check`
  (代表8行を今のコードで出し直し、指標・方針の説明文と共に `docs/narrative/` にバイト一致で在ることを確かめる)。
- `make story`: `docs/narrative/{play-order,ablation,tension}.json` を書き出す。`make story-check` は全行の再生成と照合。
  行はバイト一致で比べるので、生成・確認は Debian 13(gcc 14/libm)で行う(CI は Dockerfile の `docker build .`)。
  ローカルでは Docker を使わず、同じ Debian パッケージを一時領域へ展開した処理系でもよい。
- `make bench`: 解析解との比較、一定バイアスの加速、減速の実測。
- `make web`: Emscripten が必要。`dist/` 全体で 10MB 以下。
- `make smoke`: ローカル限定の Playwright 実入力・原画読込・画像保存。
- `make plots`: 既存の CSV/SVG/GIF を再生成。
- `make theory-figs`: `docs/theory/figures/` の図と実測値の表を `tests/theory_figs.c` から再生成。`make theory-check`(Python 標準ライブラリ)は
  `docs/theory/README.md` の対応表(文 → 頁 → 図 → 関数 → テスト)の欠け・リンク切れ・消えた関数名・未掲載の公開関数で落ちる。
  法則・規則を足したら同じ PR で頁と図と表を足す。README の「34 statements」は表の行数と合わせる。
- CI は PR の軽量ゲート `docker build .`(Dockerfile の中で `make test` と `make plots`)だけ。ブラウザー撮影・Web ビルドはローカル。
- 保存・乱数は使わない。URL のサブパスで動作し、外部通信を追加しない。
- 整形・lint・型検査は `make fmt` / `make check-style`(clang-format・clang-tidy・-Werror、Ruff・mypy strict、Biome・tsc --checkJs。版は uv.lock と package-lock.json)。抑制コメント・除外は置かない。C ライブラリのヘッダーが既定の場所に無い端末は `TIDY_EXTRA="-isystem <dir>"`。
  Biome の対象外は書いていない生成物だけ: `docs/narrative/{play-order,ablation,tension}.json`(`make story`)と `docs/theory/figures/values.md`(`make theory-figs`)。Ruff で外すのは両立しない規則の片方だけ(pyproject.toml に相手と理由)。

## 衝突とブリーザー(2026-11-13、Issue #2)

- `src/pair.c` は `src/field.c` を変えずに、キンク–反キンク(Perring–Skyrme)とブリーザーの厳密解・初期条件・運動量・中心の位置・位相のずれと振動数の測り方を持つ。
  `src/pair_web.c` は観測画面「Collisions & breathers」(`web/collide.mjs`)の入口。端末版は `./field-ripple --collide docs` が `docs/collision.gif` を書く(`make plots` に含む)。
- `tests/test_pair.c` が解析解との照合(ずれ 5 %・振動数 1 %・エネルギー・運動量・格子での 2 次収束)を強制する。理論は `docs/theory/06-collisions-and-breathers.md`(S27〜S34)。
- 格子の限界: v = 0.95 は幅が 3 格子でずれが 9 % 外れる、ω = 0.2 は振動数が 0.94 % 高い(dx を半分で 1/4)。

## BGM(2026-11-27、Issue #34)

- ブラウザー版だけに BGM。`web/bgm.mjs` の `cue()` が画面から曲を選ぶ: 入口・自由観測・衝突の画面 = observatory(基調のバラード)、夜の区間 = line(戦闘の役、pulse)、場面 = story(0.7 倍、重い場面と夜の一時停止 0.4 倍)、夜明け = dawn。全部器楽。端末版・CSV/SVG/GIF は無音。
- 曲は ACE-Step 1.5(MIT)の独自生成。`docs/bgm/plan.json` から作り、`scripts/bgm_bake.py` の門を緩めずに通した物だけ(`docs/bgm.md`)。第三者の音声は使わない。最初の操作の前は読まない。
- 消音(♪ 44px・M)は出口(master)でも切る。`node scripts/bgm-smoke.mjs`(ローカル専用)が確かめる。

## 独自原画の例外 (2026-10-24、Issue #8)

`assets/observatory.jpg` は Codex built-in image_gen で生成した独自デザイン。
第三者の画像・音声・フォント、既存作品の意匠は持ち込まない。
原画は入口と観測画面の背景に実描画し、物理グラフは C の配列から描く。
生成指示・採否は `docs/art-direction.md`、実画面は `docs/images/` に置く。
観測室(自由観測)には人物・物語を足さない。物語は下の「The Flood Line」に分ける。

## The Flood Line(物語の層、2026-11-03、Issue #7。指示者決定によるシナリオ重厚化)

- `src/line.c` は `src/field.c` を変えずに上に載る遊びの層(振り子の鎖 = sine-Gordon の力学模型、一様なトルク = ε)。
  場面は固定の進行点(夜の始まり・各区間の終わり)で開き、物語が変えるのは電池の残量・次の印・速度計の揺れ・濡れた電池の漏れ・
  失った turn の代償・ドラムのトルクだけ。台詞は `web/app.mjs`、ビート表は `docs/narrative/beats.json`。
- モーターは 2π t(線の最も遅い振動の 1 周期)かけて回り始め・止まる。急なトルクは線全体を鳴らし続け、解の外で turn が壊れるため。
- outcome は完走時間と画面の失敗回数。赤表示時間は resource とし効き目・選択の得に数えない。
  ablation は96 seedの対、tension は独立192夜。4ビートは両outcomeで同じ期待方向、選択は両道の得を `make test` で必須にする。
- bench の自動操作は `tests/line_policy.h`(計器だけを読む人に近い操作)、種は `sub_seed`(XOR・足し算を使わない)。
- 物語の再生操作(#27): 時間で流れる物語の場面は 0(場面は選択を押すまで止まり、帯・実演・時計は本編の時間)。時間で流れる場面を足す PR で、スキップ・2 倍早送り・0.5 倍遅送り・一時停止・再開を同時に入れる。

## 記録

README は英語主・日本語補足。public repo の commit/PR に AI 署名を付けない。
提出・デプロイはこのスプリントの範囲外。生成物 `dist/`・依存・キャッシュは追跡しない。

## Branches

- Work branch → pull request into `dev` (development and checks) → production only through a pull request from `dev` into `main` (merge commit). `main` is protected: pull request required, no force push, no deletion. Do not push to `main` directly.
