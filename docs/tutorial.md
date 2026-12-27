# First-time onboarding (#73 B1, #74 B2, #75 B3; part B of parent #37)

The onboarding card (`createCoach` in `web/coach.mjs`) highlights one control at a time (a yellow outline) and moves on after that control is actually used.
The card presses nothing and does not change the C values (field, turn, battery, marks, verdicts, story effects). Read and skipped states are remembered only within the same tab and are not saved (a new tab starts unread).
Each step stays up for at least 0.8 s (so a fast hand does not skip reading the next card). The words come from keys in the dictionary (`web/i18n.mjs`), with Japanese and English kept in step.

## Free observation (B1 #73, card `#free-coach`, above the chart)

| Step | Highlighted | Condition to move on (counted by the page) | What it teaches |
| -- | -- | -- | -- |
| 1 | Starting speed 0.6 c | a non-zero speed button was pressed | it starts from the exact shape of a moving kink, with width √(1 − v²) |
| 2 | Resume / pause | that button was pressed | pause and read t, the speed (c), the energy E and the width |
| 3 | Reset | that button was pressed | back to t = 0 of the chosen start |
| 4 | → Push right | the field advanced at least one step under a rightward push (ε) | a constant push speeds it up; let go and it coasts |
| 5 | ← Push left | the field advanced at least one step under a leftward push | the opposite push slows it down. The curve is the C computation |

## The night (B2 #74, card `#coach`, below the heading above the line)

It appears after the opening scene (hut) is closed. It is hidden while a scene is open and after dawn, and the step waits.

| Step | Highlighted | Condition to move on (C values) | What it teaches |
| -- | -- | -- | -- |
| 1 | → Down the valley | `motor` went above 0.3 | the motor takes 2π t to spin up (the existing ramp) |
| 2 | → Down the valley | after 1, `motor` is almost 0 and the turn is moving | it stops just as slowly, then coasts |
| 3 | ← Up the valley | `motor` went below −0.3 | brake before the mark and watch Speed, read |
| 4 | The line chart | `leg` is 1 or more (C counted the first mark as reached) | the arms take a turn within 1.0 whose reading is slower than 0.08 |

## New mechanics and scene controls (B3 #75)

| First appearance (C value) | How it is shown | Word key |
| -- | -- | -- |
| The first scene (hut) | a yellow line below the scene text | `tell-close` |
| The first choice (stones, 2 answers) | same | `tell-choice` |
| Battery in the red (from hop 1, `charge` < `redLine`) | a 6 s note on the night card | `tell-red` |
| Gauge wobble (from hop 1, `wobble` > 0.1) | same | `tell-wobble` |
| A turn was lost (banner 2) | same | `tell-lost` |
| Battery ran dry (banner 3) | same | `tell-dry` |
| Too fast for the arms (banner 4) | same | `tell-knock` |
| Leak of a wet battery (`leak` > 0) | same | `tell-leak` |

Notes appear only when no onboarding step is showing (the step is read first). A choice waits until pressed, and neither the card nor the notes pick an answer.

## Verification

"free walk-through: preset, pause, reset, right and left push done by real input, no Skip" and
"flood line walk-through: motor up, let go, brake and a held mark by the driver; the first scene and the first choice explain themselves" in `make smoke`.
Neither presses Skip; they confirm the onboarding runs to the end with only the real keys and clicks of the automatic driver.

## Collisions and breathers (B4 #76, card `#collide-coach`, below the "Current field" heading)

It appears when "Collisions & breathers" is opened from the entrance (the free observation card is not shown). The conditions are counted from `window.collideView` (values from src/pair_web.c).

| Step | Highlighted | Condition to move on | What it teaches |
| -- | -- | -- | -- |
| 1 | Run | the run moved (`running`) | the kink and antikink pass through each other; the shift is measured after the run, next to the theory |
| 2 | Speed choice | v became something other than 0.5 in the two-body pair | every choice restarts from the exact solution; slower pairs shift more |
| 3 | Breather | `mode` became 1 | below the threshold they do not separate and breathe at ω. ω comes from the zero crossings of φ(0, t) |
| 4 | Largest difference from the exact solution | the breather ran | the difference is the grid's own error (about 0.1 rad at v = 0.5), not new physics |

No new physics, characters, story or score are added.

## Step-by-step cards page (B5 #77)

The dialog opened by "? Step-by-step cards" on the entrance and in free observation lists the full text of the steps of the 3 onboardings (free observation, The Flood Line, collisions and breathers) and whether each was read in this tab.
"Practise again" only marks that onboarding as unread, so its card starts from the first step the next time that screen opens (the counted actions are emptied too).
It never touches the C values of the field, the night or the collisions, and saves nothing (a new tab starts unread). Practice results never mix into the story's progress or the field arrays (the card only counts).

"collisions walk-through done by the runs; how-to page lists 3 lessons with their read state, Practise again forgets one" in `make smoke` checks it.
