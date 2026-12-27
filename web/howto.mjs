// The how-to-play page (#77 B5, docs/tutorial.md): every walk-through's steps to read again at any time, whether
// each was read in this tab, and "Practise again", which only forgets that the lesson was read so its card runs
// once more the next time that screen is opened. It never starts, resets or answers anything in the C engine,
// and nothing is stored: a new tab starts unread.
import { obs } from './i18n.mjs';

/** @typedef {{ forget: (name: string) => void, wasRead: (name: string) => boolean }} Reader */

/** @param {string} id */
const el = (id) => {
  const element = document.getElementById(id);
  if (!element) throw new Error(`missing #${id}`);
  return element;
};

/**
 * @param {[string, Reader, string[]][]} lessons lesson name, the coach that teaches it, and the dictionary keys
 *   of its steps in order
 */
export function startHowTo(lessons) {
  const found = el('howto');
  if (!(found instanceof HTMLDialogElement)) throw new Error('#howto is not a dialog');
  const dialog = found;
  const list = el('howto-list');
  function paint() {
    dialog.lang = document.documentElement.lang;
    el('howto-title').textContent = obs('howto-title');
    el('howto-lead').textContent = obs('howto-lead');
    el('howto-close').textContent = obs('howto-close');
    list.replaceChildren();
    for (const [name, reader, keys] of lessons) {
      const read = reader.wasRead(name);
      const section = document.createElement('section');
      section.className = 'howto-lesson';
      section.dataset.lesson = name;
      const head = document.createElement('h3');
      head.textContent = obs(`lesson-${name}`);
      const state = document.createElement('span');
      state.className = read ? 'howto-state read' : 'howto-state';
      state.textContent = obs(read ? 'howto-read' : 'howto-unread');
      head.append(' ', state);
      const steps = document.createElement('ol');
      for (const key of keys) {
        const item = document.createElement('li');
        item.textContent = obs(key);
        steps.append(item);
      }
      const practise = document.createElement('button');
      practise.type = 'button';
      practise.className = 'howto-practise';
      practise.dataset.lesson = name;
      practise.textContent = obs('howto-practise');
      practise.onclick = () => {
        reader.forget(name);
        dialog.close();
      };
      section.append(head, steps, practise);
      list.append(section);
    }
  }
  function open() {
    paint();
    dialog.showModal();
  }
  for (const button of document.querySelectorAll('.howto-open'))
    if (button instanceof HTMLButtonElement) button.onclick = open;
  el('howto-close').onclick = () => dialog.close();
  return { paint, open };
}
