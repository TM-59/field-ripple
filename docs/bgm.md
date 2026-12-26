# BGM (M63 #34)

Policy (the owner's game BGM rules): the base is a ballad. The battle role and the story use separate tracks, switched with the scene. Songs with vocals only where no text is read.

## Playback path

Web Audio playback was added only to the browser version (the page that runs the C physics with Emscripten). The physics stays in C; JS only picks the track from the screen.
The terminal version and CSV/SVG/GIF stay silent. There is no separate page (the collisions and breathers screen is inside the same page, so it uses the base track).
The tracks `bgm/list.json` and `bgm/<track>.ogg` are loaded after the first interaction (not in the initial load). A track that cannot be loaded or decoded stays silent without stopping play.

## Scene → track

| Screen | Track | Level |
|---|---|---|
| Entrance, free observation, collisions and breathers | observatory (the base ballad) | 1 |
| While running a night of The Flood Line (hops) | line (the battle role, pulse) | 1 (0.4 while the night is paused) |
| Night scenes (hut, stones, bell) | story | 0.7 |
| Heavy scenes (spill, ford, cut) | story | 0.4 |
| The dawn scene (the ending, dawn) | dawn | 1 |

There is no opponent or main fight. The hops, where a turn is sent and held on a mark, take the battle role. Free observation normally waits until pressed, so pausing does not lower it. Scenes wait until a choice is pressed (they are not time-driven). The decision is `cue()` in `web/bgm.mjs` (it reads only the screen mode, the scene, its weight and whether the night is paused).

- Switching is a 2.5 s crossfade. Pause is 0.4x.
- **All instrumental**: every scene reads text or instruments, so no vocal tracks were made.
- Mute: ♪ (44px) in the header and `M`. Not saved (this repository has no saving). Mute also cuts at the output (master), so a track still fading out in a crossfade goes silent at the same time (avoiding from the start a gap found in another project).

## Tracks (chosen take and gate values)

| Scene (track) | Screens | Gate | Chosen | Passed | Loop | LUFS / peak | Seam timbre | Dip / quiet window | Size |
|---|---|---|---|---|---|---|---|---|---|
| observatory | base (entrance, free observation, collisions and breathers screens) | soft | observatory-c1-s916 | 12/12 | 21.818 s | -15.9 / -2.2 dBFS | 0.44 | 0.0 s / 0.0 | 480,881 B |
| line | battle role (while sending turns in the hops of The Flood Line) | pulse 54.1 BPM (planned 108) | line-c0-s911 | 10/12 | 35.662 s | -16.0 / -3.9 dBFS | 0.47 | 0.0 s / 0.0 | 845,449 B |
| story | story (The Flood Line scenes; 0.4x in heavy scenes and while paused) | soft | story-c0-s916 | 9/12 | 25.714 s | -16.0 / -1.8 dBFS | 0.49 | 1.5 s / 0.098 | 518,557 B |
| dawn | ending (the scene at the end of the night) | soft | dawn-c0-s916 | 11/12 | 16.0 s | -16.0 / -1.2 dBFS | 0.54 | 0.0 s / 0.0 | 374,270 B |

Total 2,219,157 B (4 tracks). 42/48 passed. The values of every candidate are in `docs/bgm/gate.md`, the raw values in `docs/bgm/report.json`.

## How they were made

1. Plan: `docs/bgm/plan.json` (scene × 2 captions × 6 seeds, seeds 911 to 916. No caption or seed is shared with other works). Captions describe only the sound and never name a song, composer or work.
2. Generation: ACE-Step 1.5 turbo (MIT, 8 steps) on a Colab L4 in one allocation (compute units 587.62 → 587.5, 297.0 s for one run from the terminal, 48 takes), driven by the owner's private tooling.
   When Colab is not available, the fallback is `scripts/bgm_gen.py` (local CPU).
3. Gate and export: `python scripts/bgm_bake.py --takes <dir>` in the music environment (needs ffmpeg).
   The gate uses the same values as the owner's other games, without loosening: soft (ballad, story, ending) uses the soft gate of the owner's mood checker, pulse (battle role) uses PULSE_GATE + tempo ±5%; all have -16 LUFS ±1.5, peak -1 dBFS, a seam timbre jump of 2x or less and a 12 dB dip of 2 s or less; pulse has a quiet-window share of 0.10 or less, and soft loops are 16 s or longer.
   The scripts/ of this repository are under Ruff ALL and mypy strict, so the original `scripts/bgm_bake.py` from another game was rewritten with the same gate (reading, writing and plotting with ffmpeg instead of soundfile or matplotlib). That the gate verdicts match the original script was confirmed in current-swimmer #34 by comparing 48 takes (the same script).
4. Origin and terms: the tracks are original audio generated with ACE-Step 1.5 (MIT, no third-party rights claimed over the output) from the local plan. No third-party audio, lyrics or melodies are used. No external generative AI or API key is used.

## Waveforms and spectra (own observations)

Each image joins 2 loops, with the seam in the middle (waveform on top, log-frequency spectrum below).

- `observatory`: a sparse melody and chords continue without a break; only the first 3 s have a thicker high band. No step is visible at the seam (timbre jump 0.44).
- `line`: the beat continues at even intervals. Only about 1.5 s just before the seam lose the percussion and the low band (a transition once per 35.7 s loop; the level never drops 12 dB below the median, dip 0 s, quiet window 0).
- `story`: quiet between phrases, swelling in each phrase. The longest quiet is 1.5 s (inside the 2 s gate), quiet-window share 0.098.
- `dawn`: one strong hit at the head of the loop (peak -1.2 dBFS, inside the -1 dBFS gate), followed by fine notes. The hit returns every 16.0 s loop.

Listening by a person is not a gate (only takes that passed the objective gate are used).

## Tests

- `node scripts/bgm-smoke.mjs` (local only, port `FR_BGM_PORT` default 22081, record `docs/bgm/smoke.json`):
- nothing fetched before the first press
- observatory plays (output -21.3 dBFS)
- story plays (output -25.9 dBFS)
- mute during a crossfade silences the fading track too (output -120 dBFS)
- line plays (output -17.8 dBFS)
- pause ducks (output -17.8 → -36.9 dBFS)
- ♪ mutes and restores (output -120 → -26.4 dBFS)
- cues: heavy scenes story 0.4x, dawn, entry and observatory (paused or not) observatory
- dist bytes
- dist 2,608,745 B (inside the 10 MB gate, including the 4 BGM tracks at 2,219,157 B).
- The existing `make test` (physics, GIF, story, collisions, `story_bench --check` 8 rows identical) and `node scripts/smoke.mjs` (19 items, running a night with real input) still pass unchanged.
- Playability gate (the owner's checker, main and the branch in the same window, 2026-11-27 08:44): main 7/7, branch 7/7 (② tap to progress p 10.7 / l 12 s → 10.3 / 13 s).
