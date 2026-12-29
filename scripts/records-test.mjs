// Unit and real-WASM automated playthrough test for Field Ripple records and 5-stage title.
// Run: node scripts/records-test.mjs (requires `make web` for dist/field.mjs).
import assert from 'node:assert/strict';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { OBS } from '../web/i18n.mjs';
import {
  buttonLabel,
  completionPercent,
  createRecordsState,
  encodeRecords,
  ITEMS,
  observeCollide,
  observeFree,
  observeLine,
  parseRecords,
  RECORDS_KEY,
  recordsViewModel,
  SHELVES,
  TITLE_STAGE_COUNT,
  titleStage,
  titleStageAsset,
  unlockIds,
} from '../web/records.mjs';

const SCENE_IDS = ['hut', 'stones', 'bell', 'spill', 'ford', 'cut', 'dawn'];

// 1. Catalog integrity and i18n coverage
assert.equal(ITEMS.length, 16);
assert.equal(SHELVES.length, 4);
assert.equal(new Set(ITEMS.map((i) => i.id)).size, ITEMS.length);
assert.equal(RECORDS_KEY, 'field-ripple.collection.v1');
for (const item of ITEMS) {
  for (const lang of /** @type {const} */ (['en', 'ja'])) {
    for (const part of ['title', 'desc', 'hint']) {
      const key = `rec-${item.id}-${part}`;
      assert(OBS[lang][key] && OBS[lang][key].length > 0, `missing ${lang}:${key}`);
    }
  }
}

// 2. Percentage bounds: 0% fresh, <= 99% with any 1 item missing, 100% complete
{
  const fresh = createRecordsState();
  assert.equal(completionPercent(fresh), 0);
  assert.equal(titleStage(fresh), 0);
  assert.equal(buttonLabel(fresh, 'en'), 'Records 0%');

  const allIds = ITEMS.map((i) => i.id);
  for (const omit of allIds) {
    const s = createRecordsState();
    unlockIds(
      s,
      allIds.filter((id) => id !== omit),
    );
    assert(completionPercent(s) <= 99, `missing ${omit} must be <= 99%`);
    assert(completionPercent(s) >= 90, `missing ${omit} should be near 93%`);
  }
  const full = createRecordsState();
  unlockIds(full, allIds);
  assert.equal(completionPercent(full), 100);
  assert.equal(titleStage(full), TITLE_STAGE_COUNT - 1);
}

// 3. Redaction: locked cards never leak real titles or descriptions in EN or JA
{
  const fresh = createRecordsState();
  for (const lang of /** @type {const} */ (['en', 'ja'])) {
    const vm = recordsViewModel(fresh, lang);
    const serialized = JSON.stringify(vm);
    for (const item of ITEMS) {
      const realTitle = OBS[lang][`rec-${item.id}-title`];
      const realDesc = OBS[lang][`rec-${item.id}-desc`];
      assert(!serialized.includes(realTitle), `locked ${lang} leaked title: ${realTitle}`);
      assert(!serialized.includes(realDesc), `locked ${lang} leaked desc: ${realDesc}`);
    }
    for (const sh of vm.shelves) {
      for (const card of sh.items) {
        assert.equal(card.unlocked, false);
        assert.equal(card.title, '???');
      }
    }
  }
}

// 4. Persistence: unknown IDs survive round-trip, malformed JSON is safe
{
  const raw = JSON.stringify({
    v: 1,
    unlocked: ['scene.hut', 'future.record.v9', 'ending.ford'],
    unseen: ['scene.hut', 'unknown.unseen'],
  });
  const parsed = parseRecords(raw);
  assert.equal(parsed.unlocked.size, 2);
  assert.deepEqual(parsed.unknown, ['future.record.v9']);
  const reparsed = parseRecords(encodeRecords(parsed));
  assert.deepEqual(reparsed.unknown, ['future.record.v9']);
  assert.equal(reparsed.unlocked.has('scene.hut'), true);
  assert.equal(reparsed.unlocked.has('ending.ford'), true);

  for (const bad of ['', '{broken', 'null', '42', '{"unlocked":123}']) {
    const s = parseRecords(bad);
    assert.equal(completionPercent(s), 0);
  }
}

// 5. Title stages progress monotonically from 0 to 4
{
  const s = createRecordsState();
  const stages = [titleStage(s)];
  unlockIds(s, ['scene.hut']);
  stages.push(titleStage(s));
  unlockIds(s, ['scene.stones', 'route.mill', 'scene.bell']);
  stages.push(titleStage(s));
  unlockIds(s, ['scene.spill', 'scene.ford']);
  stages.push(titleStage(s));
  unlockIds(s, ['scene.cut', 'scene.dawn', 'ending.ford']);
  stages.push(titleStage(s));
  assert.deepEqual(stages, [0, 1, 2, 3, 4]);
  for (let i = 0; i < TITLE_STAGE_COUNT; i += 1) {
    assert.equal(titleStageAsset(i), `./assets/title-stage-${i}.jpg`);
  }
}

// 6. Real compiled WASM automated playthrough reaches 100% (16 / 16)
const fieldModuleUrl = pathToFileURL(path.resolve('dist/field.mjs')).href;
const { default: loadField } = await import(fieldModuleUrl);
const field = await loadField();

/**
 * Drives one full night of The Flood Line using the real C/WASM solver.
 * @param {ReturnType<typeof createRecordsState>} records
 * @param {{ routeChoice: number; fordChoice: number }} plan
 */
function playNight(records, plan) {
  field._lw_reset();
  let guard = 0;
  while (guard < 40000) {
    guard += 1;
    const sceneIdx = field._lw_value(7);
    const leg = field._lw_value(6);
    const route = field._lw_value(13);
    const ending = field._lw_value(17);
    const fails = field._lw_value(9);
    const sceneId = sceneIdx >= 0 ? (SCENE_IDS[sceneIdx] ?? null) : null;
    observeLine(records, { sceneId, leg, route, ending, fails });

    if (sceneId === 'dawn') return { fails, ending };
    if (sceneIdx >= 0) {
      let opt = 0;
      if (sceneId === 'stones') opt = plan.routeChoice;
      else if (sceneId === 'ford') opt = plan.fordChoice;
      field._lw_answer(opt);
      continue;
    }

    // Instrument-only feedback policy matching the physical controls (down = 1, up = 2, coast = 0).
    const held = field._lw_value(22);
    if (held > 0) {
      field._lw_command(0);
      field._lw_tick(1);
      continue;
    }
    const x = field._lw_value(0);
    const v = field._lw_value(1);
    const coastV = field._lw_value(32);
    const target = field._lw_value(11);
    const rem = target - x;
    const dist = Math.abs(rem);
    const dir = rem >= 0 ? 1 : -1;
    const toward = dir > 0 ? 1 : 2;
    const away = dir > 0 ? 2 : 1;
    const motor = field._lw_value(31);
    const torque = leg >= 4 ? 0.08 * 0.65 : 0.08;
    const ramp = 2 * Math.PI;
    const e = motor * torque;
    const exactCoast = v + (((2 * Math.PI * e) / 8) * Math.abs(e) * ramp) / 0.08 / 2;
    const speed = (dist < 2.2 ? exactCoast : coastV) * dir;
    const dEff = Math.max(0, dist - (dist < 2.2 ? 0 : 0.6) - Math.max(speed, 0) * ramp * 0.85);
    const g = 1 + (dEff * 2 * Math.PI * torque) / 8;
    const brakeV = Math.sqrt(Math.max(0, 1 - 1 / (g * g)));
    const aim =
      dist < 0.7 ? 0 : dist < 2.2 ? Math.min(0.032, brakeV * 0.7) : Math.min(0.45, brakeV * 0.78);
    const band = dist < 0.7 ? 0.025 : 0.018;
    const cmd = speed < aim - band ? toward : speed > aim + band ? away : 0;
    field._lw_command(cmd);
    field._lw_tick(1);
  }
  throw new Error(
    `night did not reach dawn (leg=${field._lw_value(6)}, scene=${field._lw_value(7)})`,
  );
}

{
  const playState = createRecordsState();
  // Route 1: mill bell + ford bell
  const r1 = playNight(playState, { routeChoice: 0, fordChoice: 0 });
  assert.equal(r1.ending, 0);
  // Route 2: church bell + hill siren
  const r2 = playNight(playState, { routeChoice: 1, fordChoice: 1 });
  assert.equal(r2.ending, 1);

  // Free observation at 0.9 c
  field._fr_reset(0.9);
  field._fr_step(0.0, 40);
  observeFree(playState, {
    velocity: field._fr_velocity(),
    width: field._fr_width(),
    time: field._fr_time(),
  });

  // Collisions & breathers: pair mode + breather mode
  field._pw_reset(0, 0.5);
  for (let i = 0; i < 60; i += 1) field._pw_step(10);
  observeCollide(playState, {
    mode: field._pw_value(16),
    time: field._pw_value(0),
    start: field._pw_value(1),
  });

  field._pw_reset(1, 0.5);
  for (let i = 0; i < 30; i += 1) field._pw_step(10);
  observeCollide(playState, {
    mode: field._pw_value(16),
    time: field._pw_value(0),
    start: field._pw_value(1),
  });

  const missing = ITEMS.map((i) => i.id).filter((id) => !playState.unlocked.has(id));
  assert.deepEqual(missing, [], `unreachable records in playthrough: ${missing.join(', ')}`);
  assert.equal(completionPercent(playState), 100);
  assert.equal(titleStage(playState), 4);
}

console.log(
  'PASS records: 16/16 catalog, bounds, redaction, persistence, 5 stages, real WASM 100%',
);
