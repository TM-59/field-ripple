# field-ripple

A sine-Gordon field experiment in C11 + libm. `src/field.c` is the source of truth for the physics.
Keep the terminal version, CSV/SVG and GIF; the browser version runs the same C through Emscripten.
Never replace numeric charts with decorative images. Units are stated as dimensionless quantities with c=1.

## Checks

- `make test`: checks of the physics, GIF, the browser C adapter and the story layer (`test_line`), plus `story_bench --check`
  (regenerates the 8 representative rows with the current code and confirms they are in `docs/narrative/` byte for byte, with the metric and policy descriptions).
- `make story`: writes `docs/narrative/{play-order,ablation,tension}.json`. `make story-check` regenerates and compares every row.
  Rows are compared byte for byte, so generate and check them on Debian 13 (gcc 14/libm) (CI uses `docker build .` from the Dockerfile).
  Locally, a toolchain made by extracting the same Debian packages into a temporary directory also works, without Docker.
- `make bench`: comparison with the analytic solutions, acceleration under a constant bias, measured deceleration.
- `make web`: needs Emscripten. The whole of `dist/` stays at 10MB or less.
- `make smoke`: local-only Playwright with real input, artwork loading and saved images.
- `make plots`: regenerates the existing CSV/SVG/GIF.
- `make theory-figs`: regenerates the figures in `docs/theory/figures/` and the table of measured values from `tests/theory_figs.c`. `make theory-check` (Python standard library)
  fails on gaps in the coverage table of `docs/theory/README.md` (statement → page → figure → function → test), broken links, vanished function names and public functions not listed.
  When adding a law or rule, add its page, figure and table row in the same PR. Keep the "40 statements" in the README equal to the number of rows in the table.
- CI is only the light PR gate `docker build .` (`make test` and `make plots` inside the Dockerfile). Browser captures and the web build are local.
- No saving and no randomness. It works under a URL sub-path and adds no external network access.
- Format, lint and type-check with `make fmt` / `make check-style` (clang-format, clang-tidy, -Werror, Ruff, mypy strict, Biome, tsc --checkJs; versions in uv.lock and package-lock.json). No suppression comments or exclusions. On machines where the C library headers are not in the default place, use `TIDY_EXTRA="-isystem <dir>"`.
  Biome skips only generated files nobody writes by hand: `docs/narrative/{play-order,ablation,tension}.json` (`make story`) and `docs/theory/figures/values.md` (`make theory-figs`). Ruff turns off only one rule of each mutually incompatible pair (pyproject.toml names the other rule and the reason).

## Collisions and breathers (2026-11-13, issue #2)

- `src/pair.c`, without changing `src/field.c`, holds the exact kink–antikink (Perring–Skyrme) and breather solutions, initial conditions, momentum, centre position, and the measurement of phase shift and frequency.
  `src/pair_web.c` is the entry for the observation screen "Collisions & breathers" (`web/collide.mjs`). In the terminal version, `./field-ripple --collide docs` writes `docs/collision.gif` (part of `make plots`).
- `tests/test_pair.c` enforces the comparison with the analytic solutions (shift 5 %, frequency 1 %, energy, momentum, second-order convergence on the grid). The theory is `docs/theory/06-collisions-and-breathers.md` (S27 to S34).
- Grid limits: at v = 0.95 the width is 3 cells and the shift is 9 % off; at ω = 0.2 the frequency is 0.94 % high (halving dx gives 1/4).

## Klein–Gordon packets (issue #98)

- `src/packet.c` prepares a small right-moving packet for the unchanged `field_step` and measures its energy centroid and carrier phase. Only `./field-ripple --packet`, `tests/test_packet.c` and page 7 of the handbook (S35) use it.

## The φ⁴ kink (issue #99)

- `src/phi4.c` is a separate leapfrog field for φ_tt = φ_xx − λφ(φ² − 1) with its exact kink, kink–antikink pairs and the leapfrog's conserved energy. Only `./field-ripple --phi4`, `tests/test_phi4.c` and page 8 of the handbook (S36) use it; `src/field.c` is unchanged.

## KdV solitons (issue #100)

- `src/kdv.c` is a separate periodic field for u_t + 6uu_x + u_xxx = 0, stepped with the Zabusky–Kruskal leapfrog scheme, with solitons to place and a crest finder. Only `./field-ripple --kdv`, `tests/test_kdv.c` and page 9 of the handbook (S37) use it; `src/field.c` is unchanged.

## Maxwell waves (issue #103)

- `src/maxwell.c` is an independent Yee field for transverse E/H in a lossless, nonmagnetic dielectric, with vacuum c = 1 and clamped E at the ends. `tests/test_maxwell.c` checks wave speeds and signed Fresnel amplitudes; handbook page 10 is S38.
- Only `./field-ripple --maxwell`, `tests/test_maxwell.c` and page 10 use it. The view freezes at t = 140, before an echo from an end is back at the glass.
- `src/wave.c` (the plucked string, page 11, S39) is used only by `./field-ripple --string`, `tests/test_wave.c` and the handbook. At the Courant number 1 its scheme is exact; the view uses that, the tests also measure 0.5 and 0.8.
- `src/quench.c` (the damped double well, page 12, S40) is used only by `./field-ripple --quench`, `tests/test_quench.c` and the handbook. `src/phi4.c` stays the undamped kink of S36.

## How to play

- How to play sits above the motor buttons on the line and at the top of free observation. `web/help.js` draws the page: it is a copy of the shared file, so do not edit it. The words and pictures are in `web/help_text.mjs` (Japanese and English). Whatever was running waits while the page is open.
- `make help-check` compares the page's numbers and button names with `src/line.c`, `src/line.h` and `web/i18n.mjs`. When a control, a limit or a label changes, change the page in the same PR.
- The step-by-step cards (`web/howto.mjs`) list the onboarding cards and also open from the bottom of the page.

## BGM (2026-11-27, issue #34)

- Only the browser version has BGM. `cue()` in `web/bgm.mjs` picks the track from the screen: entrance, free observation and collision screens = observatory (the base ballad); night hops = line (the battle role, pulse); scenes = story (0.7x, 0.4x in heavy scenes and while the night is paused); dawn = dawn. All instrumental. The terminal version and CSV/SVG/GIF are silent.
- The tracks are original generations with ACE-Step 1.5 (MIT), made from `docs/bgm/plan.json`, and only those that passed the gate in `scripts/bgm_bake.py` without loosening it (`docs/bgm.md`). No third-party audio. Nothing is loaded before the first interaction.
- Mute (♪ 44px, M) also cuts at the output (master). `node scripts/bgm-smoke.mjs` (local only) checks it.

## Exception for original artwork (2026-10-24, issue #8)

`assets/observatory.jpg` is an original design generated with Codex built-in image_gen.
No third-party images, audio or fonts, and no designs from existing works.
The artwork is drawn as the background of the entrance and the observation screen; the physics charts are drawn from the C arrays.
The prompts and decisions are in `docs/art-direction.md`, and real screenshots in `docs/images/`.
The scene pictures and portraits of The Flood Line (`assets/scene-*.jpg`, `assets/face-*.jpg`, #131) are original too. They load when their scene opens, never at the start, and the scene reads on without them.
The observatory (free observation) gets no characters or story. The story is kept separate in "The Flood Line" below.

## The Flood Line (the story layer, 2026-11-03, issue #7; a richer scenario by the owner's decision)

- `src/line.c` is a play layer on top of `src/field.c` without changing it (a pendulum chain = a mechanical model of sine-Gordon; a uniform torque = ε).
  Scenes open at fixed progress points (the start of the night, the end of each hop), and the story changes only the battery charge, the next mark, the speedometer wobble, the leak of a wet battery,
  the cost of a lost turn and the drum torque. The lines are in `web/story-en.mjs` (Japanese: `web/story-ja.mjs`), the beat table in `docs/narrative/beats.json`.
- One page carries one voice (#131). `web/voices.mjs` cuts the lines into pages (`say`, `voice` = only heard over the wire, `narrate`, `system`, `result`) and `web/story-view.mjs` draws them.
  Write a speaker as the first item of the line, never inside the words, and keep speech out of narration: `make voices-check` fails on both. `CAST` in `web/story-en.mjs` says who stands where.
  `make voices-smoke` (local) reads every page on a desktop and a phone held both ways; add a new scene to its list.
- The motor starts and stops over 2π t (one period of the line's slowest oscillation), because a sudden torque keeps the whole line ringing and breaks the turn outside the solution.
- The outcomes are the completion time and the number of on-screen failures. Time in the red is a resource and does not count toward effects or the benefit of choices.
  Ablation uses pairs of 96 seeds and tension 192 independent nights. The 4 beats point the same expected direction on both outcomes, and `make test` requires each choice to benefit both paths.
- The bench's automatic control is `tests/line_policy.h` (close to a person reading only the instruments); seeds come from `sub_seed` (no XOR or addition).
- Story playback controls (#27): there are 0 time-driven story scenes (a scene waits until a choice is pressed; the bar, the demo and the clock run on game time). A PR that adds a time-driven scene must add skip, 2x fast-forward, 0.5x slow motion, pause and resume at the same time.

## Records

The README is English. Commits and PRs in this public repository carry no AI signature.
Submission and deployment are outside this sprint. The generated `dist/`, dependencies and caches are not tracked.

## Branches

- Work branch → pull request into `dev` (development and checks) → production only through a pull request from `dev` into `main` (merge commit). `main` is protected: pull request required, no force push, no deletion. Do not push to `main` directly.
