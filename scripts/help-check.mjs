// Compares the numbers and button names on the how-to-play page (web/help_text.mjs) with the game's sources.
// Run: node scripts/help-check.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { icons, text } from '../web/help_text.mjs';

/** @param {string} file */
const read = (file) => readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');
const sources = read('src/line.c') + read('src/line.h');
/** @param {string} name */
const constant = (name) => {
  const found = sources.match(new RegExp(`#define ${name}[\\s\\\\]+([0-9.]+)`));
  assert(found, `src/line.c and src/line.h have no ${name}`);
  return String(Number(found[1]));
};
const dictionary = read('web/i18n.mjs');
for (const lang of /** @type {const} */ (['ja', 'en'])) {
  const page = JSON.stringify(text[lang]);
  for (const name of ['LINE_RED_LINE', 'LINE_LEG_LIMIT', 'PARK_DX', 'PARK_V'])
    assert(page.includes(constant(name)), `${lang}: ${name} is ${constant(name)}, not on the page`);
  assert.equal(text[lang].loop.length, icons.length, `${lang}: one picture per step`);
}
assert.match(sources, /L_LEGS = 5/, 'the page says five legs');
// Every button and label the page names must exist under that name in the dictionary.
for (const name of [
  '谷を下る',
  '谷を上る',
  '夜を始める →',
  '一時停止',
  '失敗',
  '自由観測',
  'Down the valley',
  'Up the valley',
  'Start the night →',
  'Pause',
  'Failures',
  'Speed, read',
  'Free observation',
])
  assert(dictionary.includes(`'${name}'`), `no button or label is called ${name}`);
console.log('PASS help page matches the game');
