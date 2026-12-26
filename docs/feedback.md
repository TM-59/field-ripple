# Achievements and progress in The Flood Line (#70, #71, #72; part A of parent #37)

Achievements exist only in The Flood Line. The measurement charts of free observation and of collisions and breathers get no win or loss effects (no characters, story or invented score).
The effects live only in the drawing layer (`web/celebrate.mjs` and `drawLineMoments` / `legResult` in `web/app.mjs`);
the turn, battery, marks, verdicts (C's `PARK_DX`, `PARK_V`, `PARK_T`), the motor ramp, the story effects and the bench do not change. No randomness (the splashes use the golden angle).

## Moments of achievement (A1 #70, A3 #72)

| Moment (C value) | What | How much of the screen | Seconds |
| -- | -- | -- | -- |
| The scene at the end of a hop opens (`leg` grows; stones, bell) | a result card above the scene: a large "Hop n / 5 done", 5 dots, battery left, failures, time in the red | the full width of the scene frame | until the scene is closed |
| The mark banner (`banner` = 1, no scene) | green light over the whole line, 3 ripples spreading from the turn standing on the mark, 36 splashes, large "Hop n / 5 done" and "Held on the mark · the bell rings", instead of the small green banner | the whole line chart | 2.4 s (stops if a scene opens) |
| Dawn (scene dawn, the ending) | a gold card above the ending: "5 / 5 hops carried · dawn", dots, battery left, failures, time in the red, the night's clock | the full width of the scene frame | until the scene is closed |

The mark banner actually shows on the chart only after hop 1 (the bell answer of hop 2 opens the heavy scene spill at once and C clears the banner; after hops 3 and 4 come heavy scenes).

## Not to be confused with achievement

| State | How it is shown |
| -- | -- |
| Failures (`fails`: losing the turn, running dry, hitting the arms) | the existing failure banner (amber) as before. On the result card "failures" (an outcome) is an amber row. No light or ripples |
| Time in the red (`red`, a resource) | a separate row from failures on the result card (amber when not 0). Never mixed with the outcomes (failures, the night's clock) |
| Heavy scenes (spill, ford, cut) | C clears the banner. ford and cut at the end of a hop show only one grey line "Reached hop n / 5", without green, gold or light, and any running light stops. spill is not the end of a hop, so no card |
| The opening scene (hut) | no card |

## In progress (A2 #71)

| What | Where | Value read (C) |
| -- | -- | -- |
| Battery (outer ring, red-line mark) | top-right corner of the line chart (72 px) | `charge`, `redLine` (the full scale is 0.8, the same as the battery bar in the side table) |
| Leak of a wet battery | same (a drop at the tip of the outer ring) | only while `leak` > 0 |
| Closeness to the mark (inner ring) | same | the true value `remaining` and the hop length `target − from`. Green within the arms' reach of 1.0 (`PARK_DX`) |
| Time the bell has kept ringing | same (thin inner ring) | `held` / `holdNeed` |
| Speed of the needle reading | same (the number c in the centre) | the wobbling reading `vRead`. Green below 0.08 (`PARK_V`), which the arms accept |
| Hop | same (5 dots below) | `leg` |
| Motor running / battery in the red | the outer frame of the line chart (blue / amber) | `motor`, `drift`, `charge` < `redLine` |

Closeness to the mark is the true value; the speed in the centre is the wobbling reading (keeping the story's "speedometer wobble"). The numbers in the side table stay.
Nothing is shown while a scene is open or after dawn. A legend for the "corner gauge" was added to the side description in Japanese and English.

## Reduced motion

With `prefers-reduced-motion: reduce`, ripples, splashes and bouncing text are not shown; the green light and the text stay still and fade over 2.4 s. The outer frame does not pulse.

## Verification

"flood line: result cards on the 5 leg ends …, the burst after leg 1 only, the corner gauge while a leg runs" in `make smoke`.
Real screenshots: `docs/images/line-held.jpg` (the achievement light), `line-choice.jpg` (the hop card), `line-bottom.jpg` (the one line of a heavy scene),
`line-ending-ford.jpg` and `line-ending-siren.jpg` (the dawn card), `line-play.jpg` (the corner gauge).
