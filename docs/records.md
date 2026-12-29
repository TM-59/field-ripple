# Records and evolving title (#129)

## Catalog (16 items, 4 shelves)

- **Scenes Read (`scenes`, 7)**: `scene.hut`, `scene.stones`, `scene.bell`, `scene.spill`, `scene.ford`, `scene.cut`, `scene.dawn`. Spoilers (`spill`, `ford`, `cut`) use generic non-spoiler locked hints.
- **Endings Reached (`endings`, 2)**: `ending.ford`, `ending.siren`.
- **Night Paths (`routes`, 2)**: `route.mill`, `route.church`.
- **Field & Line Feats (`feats`, 5)**: `feat.first_leg`, `feat.clean_night`, `feat.contraction`, `feat.collision`, `feat.breather`.

## Percentage, redaction, and persistence

- Completion percentage is `floor(unlocked * 100 / total)` and reaches `100%` only when all 16 items are unlocked (`<= 99%` with any 1 item missing; `0%` on a fresh state).
- Locked entries never pass real titles or descriptions into the view model or DOM: they render dark geometric inline SVG silhouettes with geometric padlocks (zero emoji), `???`, and spoiler-free hints.
- Persistence uses `localStorage['field-ripple.collection.v1']`, independent from URL language parameters and gameplay state. Unknown IDs are preserved on round-trip; malformed JSON or unavailable storage degrades safely.
- The 5-stage evolving title screen (`assets/title-stage-0.jpg` .. `title-stage-4.jpg`, derived from `assets/observatory.jpg` and documented in `docs/art-direction.md`) is computed solely from the same collection state, progresses monotonically, and loads only the active stage image on startup.

## Verification

- `make web && node scripts/records-test.mjs`: verifies catalog uniqueness, EN/JA i18n coverage, percentage bounds (`0%`, `<= 99%`, `100%`), strict non-leakage on locked cards, unknown-ID persistence, malformed-JSON fallback, monotonic 5-stage progression, and a real compiled-WASM automated playthrough reaching `16 / 16` (`100%`).
- `make check-style`, `make test`, `make bench`, `make help-check`, `make smoke`, playability gate, and desktop (`1280x720`), mobile portrait (`390x844`), and mobile landscape (`812x375`) EN/JA screenshots + text-hidden title stage screenshots.
