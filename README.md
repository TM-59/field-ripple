# field-ripple

Push a sine-Gordon kink with a field and watch it behave like a relativistic particle. A C11 scalar field theory in 1+1 dimensions, `φ_tt = φ_xx − sin φ`, a standard toy model that shares its structure with quantum field theory.

**Theory handbook:** [docs/theory](docs/theory/README.md) states every law, numerical rule and game rule the code relies on (40 statements), each with a figure, the function that implements it and the test or measurement that checks it. `make theory-figs` regenerates the figures from the solver; `make theory-check` verifies the coverage table.

The independent [Maxwell model](docs/theory/10-maxwell.md) advances a pulse on a Yee grid and checks
wave speed and signed Fresnel reflection/transmission at a dielectric: `make test_maxwell && ./test_maxwell`.
Run it with `./field-ripple --maxwell`: part of the pulse bounces off the glass upside down.

The browser observatory uses the same C solver, with live field and energy-density plots, a stationary reference curve, keyboard/touch forces and an original illustrated laboratory.

![Observatory entrance with the original laboratory illustration](docs/images/title.jpg)

## The Flood Line

The Turn Line is a mile of pendulums on a wire coupled by torsion springs, the mechanical model of the sine-Gordon equation: a full turn of the chain (the kink) runs along it like a particle, and a winding motor puts the same torque on every pendulum (the bias `ε`). Tonight the river is rising. You keep the relay hut in the middle of the line and carry five turns between the marks; each turn that stands still on a mark rings that mark's bell. Ada keeps the dam hut at the top, Kit the catch arms at Lowfield at the bottom.

- Hold **→ / D** (down the valley) or **← / A** (up the valley). The motor takes one period of the line's slowest ringing (2π t) to spin up and down, so you brake early. Bring the turn to the green mark and let it stand still with the motor off.
- The cell drains while the motor turns. In the red it is a crisis; empty, the motor stops (Kit cranks it, or later the turn is lost and Ada winds a fresh one).
- Two choices change the night: the mill bell or the church bell, and the ford bell or the hill siren. Each trades time for fewer failures: a longer bell route supplies charge, and the ford branch bypasses the leaking cell. The second choice also decides the ending.
- `src/line.c` sits on top of the unchanged `src/field.c`. Story scenes change only game numbers (charge, the next mark, how much the speed needle wobbles, a wet cell's leak, what a lost turn costs, the drum's torque). The words are in `web/app.mjs`; the beat sheet is `docs/narrative/beats.json`.

![A turn on its way to the mill mark](docs/images/line-play.jpg)
![The choice of bells](docs/images/line-choice.jpg)
![The lower posts go under: a heavy scene on a dark panel with no banner](docs/images/line-bottom.jpg)
![First light after the ford bell](docs/images/line-ending-ford.jpg)
![Upright phone, touch only](docs/images/line-mobile.jpg)

`make story` runs 972 nights (96 paired seeds for each ablation arm, plus scene-order and independent tension runs) with a keeper who reads only the gauges and writes `docs/narrative/{play-order,ablation,tension}.json`; `make test` checks the scene order, every story number, the quiet heavy scenes and both choices, and re-runs eight representative bench rows that must appear byte for byte. `make story-check` regenerates and compares every row. The two outcome metrics are the night clock and the HUD **Failures** counter; time in the red is a charge reading, recorded as `resource` and excluded from outcome tests. All four reward/punishment/loss beats must change both outcomes in the expected direction; each choice must give each path a measurable advantage. Generate and check them with Debian 13 GCC 14 and its libm (CI uses the Dockerfile; local checks can use the same Debian packages extracted into a temporary directory). See [outcome validation](docs/outcome-validation.md).

## Collisions and breathers

A kink and an antikink thrown at each other pass straight through: no reflection, no annihilation. Each comes out ahead of the path it would have taken alone by `2 √(1 − v²) ln(1/v)` (Perring–Skyrme). Below the energy of two resting kinks (16) the pair cannot part and becomes a breather that oscillates in place at `ω = √(1 − ν²)` with energy `16 √(1 − ω²)`. `src/pair.c` holds the exact solutions and the measurements; the solver is the unchanged `src/field.c`.

![Space-time maps: a pair at v = 0.5 passing through (left), a breather at ω = 0.3 (right)](docs/collision.gif)

*`./field-ripple --collide docs` (part of `make plots`): φ over x ∈ [−20, 20] across and time down; blue is −2π, amber +2π.*

| Measured on the game's grid (dx = 0.1, dt = 0.05) | Measured | Theory | Error |
|---|---|---|---|
| Forward shift after the collision, v = 0.1 | 4.58317 | 4.58209 | 0.024 % |
| Forward shift, v = 0.5 | 1.20079 | 1.20057 | 0.019 % |
| Forward shift, v = 0.9 (width four cells) | 0.091144 | 0.091851 | 0.77 % |
| Speed after / before the collision, v = 0.5 | 0.499725 | 0.499726 | 3e-6 |
| Energy after the collision / before | | | 2.2e-6 |
| Breather frequency, ω = 0.5 (20 periods) | 0.500387 | 0.5 | 0.077 % |
| Breather frequency, ω = 0.8 | 0.800116 | 0.8 | 0.014 % |
| Breather energy, ω = 0.5 | 13.8485 | 13.8564 | 0.057 % |
| Breather energy drift between breaths, ω = 0.5 | | | 7.9e-7 |
| Widest front separation, ω = 0.3 | 3.8168 | 3.82471 | 0.21 % |

Errors are second order in the grid spacing (halving dx divides them by 3.998 for the shift at v = 0.7 and 4.003 for ω = 0.3). The limits: at v = 0.95 the soliton is three cells wide and the shift is 9 % off; ω = 0.2 breathers run 0.94 % fast. Derivations, figures and every value: [theory handbook page 6](docs/theory/06-collisions-and-breathers.md).

In the browser, **Collisions & breathers** (on the entry screen, or below the free observation) runs the same C: choose a pair speed or a breather frequency with the slider or presets and press **Run**. The panel draws the field against the exact formula, the energy density and a space-time map, and reports the measured shift (or ω), energy, momentum and the largest gap to the exact solution.

![Collision panel after a v = 0.5 pair](docs/images/collide-pair.jpg)
![Breather at ω = 0.5](docs/images/collide-breather.jpg)
![390-pixel phone, run by taps](docs/images/collide-mobile.jpg)

## Run

```sh
make && ./field-ripple          # interactive
./field-ripple --snapshot       # one frame, no terminal needed
./field-ripple --gif docs/demo.gif  # scripted push-and-brake run as an animated GIF
./field-ripple --collide docs  # space-time maps of a collision and a breather (docs/collision.gif)
./field-ripple --packet        # a small Klein-Gordon packet: w / s change k, read the group and phase speeds
./field-ripple --phi4          # a phi^4 kink and antikink collide: w / s change the speed, they bounce or merge
./field-ripple --kdv           # a tall KdV soliton overtakes a small one: w / s change its height, both come out unchanged
./field-ripple --maxwell       # a light pulse meets glass: w / s change the index, r sends another; peaks next to Fresnel's
./field-ripple --string        # a plucked string parts into two halves: a / d move the finger, space plucks again; gap to d'Alembert's formula
./field-ripple --quench        # a symmetric field chooses between two vacua: domains through time, walls counted, energy next to theirs
make test && make bench         # native physics, GIF and presentation-adapter checks
make plots                      # regenerate CSV, SVG and GIF
make check-style                # formatter, linter and type checker (C, Python, JavaScript)
make fmt                        # apply the formatters
```

Keys: `a`/`d` push the kink left/right (a uniform bias term `ε` acts as a force), `p` pause, `q` quit. Park the kink on the `|` mark.

For the browser version, install the [Emscripten SDK](https://emscripten.org/docs/getting_started/downloads.html), activate it in the current shell, then run:

```sh
make web                       # builds dist/; enforces a 10,000,000-byte total budget
make play                      # serves the local observatory; open the printed address
```

The page opens on The Flood Line; **Free observation** opens the original observatory. There, choose an initial speed and press **Resume**, or hold **A / D**, **← / →**, or the on-screen force buttons. Release to coast; push in the opposite direction to brake. **Space** pauses (on a focused button it activates that button); **R** resets. Changing the initial speed resets and pauses the observation. All units are dimensionless, with `c = 1`. The view follows the kink; the position strip shows its location in the full domain.

The browser observation stops at `|x| ≥ 75` or `t ≥ 120`, before the kink reaches the finite grid edge. Reset to continue with a new observation. Focus loss pauses and releases held inputs. No save data, random numbers, external fonts or external requests are used.

### Actual screens

Before M4: the existing terminal field rendering, retained below and in the animated demo.

![Before: actual terminal field rendering](docs/images/before.png)

After M4: the built C/WASM observatory at initial speeds 0.6 c and 0.9 c. The cyan measured curve narrows relative to the dashed stationary curve. Amber is measured energy density on its own labelled scale.

![Coasting at initial speed 0.6 c](docs/images/coasting.jpg)
![Lorentz contraction at initial speed 0.9 c](docs/images/contracted.jpg)
![390-pixel browser view after holding the left force with touch input](docs/images/mobile.jpg)

All observatory screenshots come from the actual application. The laboratory background is fictional concept art, not a scientific measurement. See [art direction and generation prompt](docs/art-direction.md) and [validation](docs/validation.md).

![Terminal animated demonstration](docs/demo.gif)

## Model

`φ_tt = φ_xx − sin φ + ε`, leapfrog with `dx = 0.1`, `dt = 0.05`. The kink `φ = 4 atan(exp(γ(x − vt)))` has rest energy 8 and a width `1/γ`; the energy is `8γ`, exactly like a particle of mass 8. For this rising kink the bias force is `−2πε`: positive bias pushes left. Its magnitude is `2π|ε|`, so the particle approximation gives `|p| = 2π|ε|t` and `|v| = |p|/√(p² + 64)`. The browser buttons choose the bias sign to match the indicated push direction.

These particle formulas describe an ideal kink. Applying a uniform bias also excites the surrounding field, so the displayed total field energy includes background waves. Width is measured as `2 / max |∂φ/∂x|`; the plotted energy density is `φ_t²/2 + φ_x²/2 + 1 − cos φ`. The two plots use separate vertical scales. Browser calls use [Emscripten's exported C functions and typed heap access](https://emscripten.org/docs/porting/connecting_cpp_and_javascript/Interacting-with-code.html); the solver has no JavaScript reimplementation.

## Results

![profile](docs/profile.svg)
![push](docs/push.svg)
![energy](docs/energy.svg)

Pushed for 100 time units with `ε = 0.01`: simulated speed 0.614, particle theory 0.618.

## Tests

`tests/test_field.c` checks: static kink energy 8 and stays put, moving kink follows `x = vt`, energy `8γ` and conserved (1e-3), peak gradient `2γ` at v = 0, 0.6, 0.9 (Lorentz contraction), small waves follow `ω² = k² + 1`, the push matches `p/E`, renderer bounds.

`tests/test_pair.c` checks the pair against Perring–Skyrme (gap shrinking fourfold with the grid), the phase shift at v = 0.1 … 0.9 within 5 %, equal speeds before and after, energy and momentum through the collision, the breather frequency within 1 % for ω = 0.3 … 0.95, its energy `16√(1−ω²)`, no drift between breaths, its widest separation, and the browser adapter `src/pair_web.c`.

`tests/test_observer.c` compares the browser adapter with the native solver, validates samples and input bounds, and checks both push directions, finite-domain stopping and reset. `make bench` measures free motion at 0, 0.6 and 0.9 c, energy drift, contraction and push/brake behavior.

Local browser verification (Node.js and Playwright Chromium required):

```sh
npm ci
npx playwright install chromium
make smoke
```

Local-only standard entrypoints:

```sh
make check        # unit + requirement trace + bench + smoke
make test-unit    # the programs of make test, plus the docs/theory contract
make test-trace   # only testcases named [REQ-...], joined with docs/requirements.md
make test-perf    # make bench
make test-e2e     # make smoke
```

Each program is one CTest testcase (`tests/ctest/CMakeLists.txt`). A shared local runner runs them in a temporary copy of the tracked files and writes git-ignored `test-results/<run_id>/<kind>.xml` and `test-results/summary.json`. Needs `cc`, `cmake`/`ctest`, Python 3.14; the smoke also needs `emcc` and Playwright in the npm cache. Kinds not adopted and why: `test-inventory.json`.

The smoke check uses real keyboard and touch input under a non-root URL path, checks numerical results, pause/reset/focus loss, observation limits, missing-art fallback and external requests, runs two whole Flood Line nights with real keys (both endings, heavy scenes with no banner), checks phone sizes upright and sideways (words 14 CSS px or more, targets 44 px or more, the plot over half the screen), runs the collision panel with real clicks, keys and taps (WASM shift and ω equal to the native `./test_pair` values; 390×844 and 844×390 words and targets; 1440 and 1024 px without horizontal scroll), and refreshes the screenshots. CI runs only `docker build .` (make test and make plots) on pull requests. Human first-use feedback, physical mobile devices and other browser engines are **unverified**. This change does not deploy or submit the application.

## Roadmap

See the Issues: φ⁴ kinks, 2+1 dimensional fields.

Part of a series of small C physics toys, tracked in [algo-vis-panel](https://github.com/TM-59/algo-vis-panel/issues/6). MIT licensed.
