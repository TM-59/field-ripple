// One page, one voice (#131): the pages of every scene, branch and ending in both languages. No browser.
//   node scripts/voices-test.mjs

import assert from 'node:assert/strict';
import { CAST, SCENES } from '../web/story-en.mjs';
import { SCENES_JA, SPEAKERS_JA } from '../web/story-ja.mjs';
import { PAGE_CHARS, pagesOf } from '../web/voices.mjs';

/** @param {string} words */
const bare = (words) => words.replace(/\s+/g, '');
/**
 * Every list of lines a scene can show: the scene, its other branch, each ending.
 * @param {{ lines?: string[][], fordLines?: string[][], endings?: string[][] }} s
 * @returns {string[][][]}
 */
const variants = (s) => [
  ...(s.lines ? [s.lines] : []),
  ...(s.fordLines ? [s.fordLines] : []),
  ...(s.endings ?? []).map((ending) => ending.map((line) => ['', line])),
];
let total = 0,
  longest = 0;
for (const lang of /** @type {const} */ (['en', 'ja']))
  for (const s of SCENES) {
    const words = lang === 'ja' ? SCENES_JA[s.id] : s;
    for (const lines of variants(words)) {
      const pages = pagesOf({ id: s.id, lines, note: words.note }, CAST, lang);
      total += pages.length;
      longest = Math.max(longest, pages.length);
      for (const [i, [who, line]] of lines.entries()) {
        const mine = pages.filter((page) => page.line === i);
        assert.equal(bare(mine.map((page) => page.text).join('')), bare(line), `${s.id}: ${line}`);
        for (const page of mine) {
          const at = `${lang} ${s.id}: ${page.text}`;
          assert.equal(page.who, who, at);
          assert.equal(page.kind === 'narrate', who === '', at);
          assert.equal(page.side === '', who === '', at);
          // Speech inside narration would leave a reader guessing whose words they are; so would a name in the words.
          if (!who) assert.doesNotMatch(page.text, /[“”"「」]/, at);
          assert.doesNotMatch(page.text, /^(Ada|Kit|You|エイダ|キット|あなた)\s*[::「“]/, at);
          assert(page.text.length <= PAGE_CHARS[lang] * 1.2, `too long, ${at}`);
        }
      }
      assert.equal(pages.filter((page) => page.kind === 'system').length, words.note ? 1 : 0);
    }
  }
for (const who of Object.keys(CAST)) assert(SPEAKERS_JA[who], `${who} has no Japanese name`);
assert.throws(
  () => pagesOf({ id: 'x', lines: [['Nobody', 'Hello.']] }, CAST, 'en'),
  /not in the cast/,
);
process.stdout.write(`voices: ${total} pages, one voice each, at most ${longest} in a scene\n`);
