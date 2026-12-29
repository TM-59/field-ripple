# M4: the field observatory

## Direction

Ink-blue scientific concept art, cyan light and restrained amber instruments, with a quiet, readable measurement interface.

This is a physics experiment without characters or enemies. A single illustrated laboratory gives the entry and observation header a coherent setting. Mathematical curves remain calculated from `src/field.c`, never generated images. The existing terminal renderer, CSV, SVG and animated GIF remain available.

## Original artwork

Generated: 2026-10-24, one image with Codex built-in image_gen; one accepted, none rejected. The existing generated image was retained on resumption rather than generated again. No third-party artwork, fonts, audio or franchise designs were imported. No generation API key was used.

Adopted asset: `assets/observatory.jpg`, 1440 × 960, 249,674 bytes. This is a compressed copy of the generated original. It is visibly used as the entry background and the observation header background, with text protection gradients. If it fails to load, a visible notice appears and the controls and physical plots still work.

### Recorded generation prompt

> Use case: stylized-concept. Asset type: original background illustration for Field Ripple, an interactive sine-Gordon scalar field physics observatory. Create one exquisite wide 1536x1024 painterly science-fiction observatory interior: a long experimental wave chamber stretching horizontally from foreground left to vanishing point right, fine copper instrument rails, pale cyan luminous ribbon forming one smooth S-shaped kink between two flat levels, dark ink-blue room, soft warm amber indicator lamps, a few distant star windows and no people. Analog scientific instrument craftsmanship with restrained modern editorial concept-art quality, atmospheric perspective, carefully drawn machinery, soft film grain. The bottom and left third have dark uncluttered space to overlay interface text. Cyan and amber accents on deep navy. This is an evocative fictional laboratory scene, not a scientific chart: absolutely no labels, equations, numerals, words, logos, watermarks, UI panels, grids or frames. Original design only, no existing franchise references. This background will be visibly used on an application's entry screen and short header banner; the real quantitative field plot is drawn separately by code.

### Visual inspection and adoption

The image and application screenshots were inspected directly. The original contains an empty observatory, copper rails, cyan light and star windows, without garbled lettering, logos or people. The luminous ribbon is an atmospheric depiction; it is not the computed sine-Gordon profile. The entry explicitly calls the illustration an imagined laboratory. The generated ribbon's shape is not used as a measurement.

The title remains readable on the dark left side. Inside the observatory the image is confined to the header; quantitative plots sit on an opaque panel. Solid cyan, dashed grey and a separate amber density plot distinguish the measurements by line style and position as well as colour. The field axis uses radians, the distance axis follows the kink, and the position strip locates it in the finite domain.

## Local draft review

A local gemma4:e4b draft proposed checks for a hero, enemies, title artwork, image failure and load size. Hero/enemy checks were rejected because this experiment has neither. Image decode/failure, actual title rendering and the total build budget were adopted. A production fallback for oversized images was rejected: the complete build fails its size gate instead. A test tied to an arbitrary screenshot count was replaced by actual keyboard/touch and physical-result checks.

## Before and after

- `docs/images/before.png`: retained actual terminal field rendering from before M4.
- `docs/images/title.jpg`: original art in the actual browser entry.
- `docs/images/coasting.jpg`: measured coasting at initial speed 0.6 c.
- `docs/images/contracted.jpg`: measured contraction at initial speed 0.9 c, with a rest-profile comparison.
- `docs/images/mobile.jpg`: actual 390-pixel touch-controlled observation.

The numeric art score is a material-completeness proxy, not a judgment of artistic quality. Human first-use impressions and physical-device readability remain unverified.

## Progress-responsive title stages (#129)

Five lighting and atmosphere stages (`assets/title-stage-0.jpg` through `assets/title-stage-4.jpg`, 1440 × 960 progressive JPEG, 95–156 KB each) are derived directly from the original `assets/observatory.jpg` illustration using Pillow color-channel relighting and screen-blended bloom masks (no external APIs, no third-party assets, and no bare geometric placeholders):

| Stage | File | Trigger (from `field-ripple.collection.v1`) | Visual change |
|---|---|---|---|
| 0 | `assets/title-stage-0.jpg` | Initial state (`0%`) | Cold blackout midnight: dimmed indigo chamber, muted lamps and sleeping ribbon |
| 1 | `assets/title-stage-1.jpg` | First unlock (`>= 1` record) | Warm amber relay lamps and left brass generator lit; cyan wave still quiet |
| 2 | `assets/title-stage-2.jpg` | Early path / bell (`>= 25%` or fork/bell) | Vivid cyan sine-Gordon kink glowing across the rails and reflecting on the floor |
| 3 | `assets/title-stage-3.jpg` | Late crisis (`>= 55%` or `ford`/`cut`) | Full cyan wave and brass glow with rose-crimson pre-dawn breaking in the right archway |
| 4 | `assets/title-stage-4.jpg` | Any ending reached or `>= 85%` | Golden-amber sunrise flooding through the mountain archway and tall windows |

Only the single active stage image is loaded on entry; advancing a stage crossfades smoothly (`1.4s`, instant under `prefers-reduced-motion: reduce`). If the active asset returns 404, `#art-warning` is shown and all controls and physics plots continue working.

## The Flood Line: scene pictures and portraits (#131)

Five key scenes have a picture of their own, the other three share the view of your hands at the motor, and each speaker has a portrait. All are original designs made for this game with the open model FLUX.2 [klein] 4B (Apache-2.0) from the prompts below. There is no reference image, no third-party material and no named style or work.

Size 1344 × 768, 4 steps. The outer 3 % was cut off, scenes were resized to 1280 × 720 and saved as progressive JPEG, and the portraits are 256 × 256 crops.

Every prompt starts with "Painterly concept art illustration, muted ink-blue night, restrained amber lamp light, soft film grain, detailed rural 1930s valley" and ends with "Main subject in the centre of the frame, wide cinematic composition, dark calm lower edge. No text, no letters, no logo, no border."

| File in `assets/` | Shown in | Prompt (the part of its own) | Seed |
|---|---|---|---|
| `scene-hut.jpg` | The relay hut, ten at night | an old woman with short grey hair, a long dark oilskin coat and a red wool scarf turns the big iron hand crank of a winding drum inside a small wooden relay hut | 11 |
| `scene-bell.jpg` | The bell | a teenage girl with a black braid, a yellow raincoat and a flat brown cap stands on a river weir platform beside a tall iron post with a bronze bell, looking back at a line of horse carts climbing a dark hill road | 11 |
| `scene-cut.jpg` | The posts below | no people: a line of tall wooden wire posts toppling one after another into a wide flooding brown river, slack wire falling into the water | 11 |
| `scene-dawn-ford.jpg` | First light, ford bell | first light after a storm: an old cream coloured bus on a hill road, children's coats drying in its open windows, the same girl alone on the doorstep | 11 |
| `scene-dawn-siren.jpg` | First light, hill siren | pale daylight after a storm: seen from behind, the same girl walks down a wet hill road toward the bus, a tall siren pole on the hill | 11 |
| `scene-post.jpg`, `face-you.jpg` | The other scenes, and you | no face: two hands in worn leather gloves grip the wooden handles of an old iron winding motor inside a dark relay hut | 11 |
| `face-ada.jpg` | Ada | head and shoulders portrait of the old woman, weathered kind stern face, plain dark wooden hut wall behind | 11 |
| `face-kit.jpg` | Kit | head and shoulders portrait of the girl, eager worried face, rain drops, plain dark blue night behind | 11 |

Each picture was opened at full size before it was taken: hands, faces, stray letters and broken shapes. One picture was made for each prompt and all eight passed; a second seed was not needed. Known small liberties of the pictures: Ada's lamp is an electric bulb and Kit wears two braids in her portrait.

None of them is part of the first load. A scene asks for its picture when it opens, the picture fades in when it has arrived, and the words never wait for it. With the pictures blocked, the scene reads on the plain panel (`node scripts/voices-smoke.mjs` reads the whole night that way too).
