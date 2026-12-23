// The first-time walk-through (#73 B1, #74 B2, #75 B3, docs/tutorial.md). Each step lights one control and
// waits until the page reports that you used it (a push, a pause, a preset, the motor wound up and let go, a
// held mark from the C night); the coach never presses anything and never changes a C value. What was read is
// kept for this tab only (no storage). The words are dictionary keys (web/i18n.mjs), so both languages stay in step.
import { obs } from './i18n.mjs';

/** @typedef {{ target: string, key: string, done: () => boolean }} Step */

/** A step counts only after it has been on screen for DWELL ms (a fast hand does not skip the next card). */
const DWELL = 800;

/** @param {string} id */
const el = (id) => {
  const element = document.getElementById(id);
  if (!element) throw new Error(`missing #${id}`);
  return element;
};

/**
 * A coach card: #<id>, #<id>-text, #<id>-count and #<id>-skip in web/index.html ('coach' on the night,
 * 'free-coach' in free observation).
 * @param {string} [id]
 */
export function createCoach(id = 'coach') {
  /** @type {Set<string>} */
  const seen = new Set();
  /** @type {{ name: string, steps: Step[] } | null} */
  let lesson = null;
  let index = 0;
  let shownAt = 0;
  let note = '';
  let noteUntil = 0;
  /** @type {Set<string>} */
  const told = new Set();
  /** @type {Element | null} */
  let marked = null;

  /**
   * Starts the lesson `name` unless this tab has already finished or skipped it.
   * @param {string} name
   * @param {Step[]} steps
   */
  function teach(name, steps) {
    if (seen.has(name) || lesson?.name === name) return;
    lesson = { name, steps };
    index = 0;
    shownAt = Number.NEGATIVE_INFINITY;
  }

  /** Ends the running lesson and marks it read for this tab. */
  function skip() {
    if (lesson) seen.add(lesson.name);
    lesson = null;
  }

  /** Stops the running lesson without marking it read (another mode was chosen). */
  function leave() {
    lesson = null;
  }

  /**
   * Forgets that `name` was read, so the next teach() runs it again (the how-to-play page's practice).
   * @param {string} name
   */
  function forget(name) {
    seen.delete(name);
  }

  /** @param {string} name */
  const wasRead = (name) => seen.has(name);

  /**
   * A short note the first time something new shows up (the red line, a tow, a dead engine, a choice).
   * @param {string} key dictionary key of the note
   * @param {number} now milliseconds
   */
  function tellOnce(key, now) {
    if (told.has(key)) return;
    told.add(key);
    note = key;
    noteUntil = now + 6000;
  }

  /**
   * Moves at most one step per call and paints the card. `away` hides the card (a scene has the chart:
   * its own answers must stay free to tap) while the step keeps waiting.
   * @param {number} now milliseconds
   * @param {boolean} away
   */
  function tick(now, away) {
    marked?.classList.remove('coach-target');
    marked = null;
    const box = el(id);
    if (shownAt === Number.NEGATIVE_INFINITY || now < shownAt) shownAt = now;
    const ready = lesson?.steps[index]?.done();
    if (ready && now - shownAt >= DWELL) {
      index++;
      shownAt = now;
    }
    if (lesson && index >= lesson.steps.length) skip();
    const step = lesson?.steps[index];
    const showNote = !step && now < noteUntil;
    box.hidden = away || (!step && !showNote);
    if (box.hidden) return;
    box.dataset.kind = step ? 'step' : 'note';
    box.dataset.lesson = step && lesson ? lesson.name : '';
    box.lang = document.documentElement.lang;
    el(`${id}-text`).textContent = obs(step ? step.key : note);
    el(`${id}-count`).textContent = step && lesson ? `${index + 1}/${lesson.steps.length}` : '';
    el(`${id}-skip`).hidden = !step;
    el(`${id}-skip`).textContent = obs('coach-skip');
    if (step) {
      marked = document.querySelector(step.target);
      marked?.classList.add('coach-target');
    }
  }

  /** What the card shows, for automated checks. */
  const view = () => ({ lesson: lesson?.name ?? null, step: lesson ? index : -1, seen: [...seen] });

  return { teach, skip, leave, forget, wasRead, tellOnce, tick, view };
}
