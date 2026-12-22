// Synced from bymiti/mtmath by scripts/sync-core.sh. Do not edit it here; change it in mtmath and sync again.
import { andSoOn, blank, emptyBox, matchSides, signNames } from './kid/kid-copy.vi.js';
import { htmlText, spokenUnits } from './tex-text.js';

/** Marks the end of a table cell, and of a table row or a block, in the copied text. */
const CELL = '\u2063';
const ROW = '\u2064';

/**
 * Text to read aloud from rendered content: what a screen reader would read.
 * Formulas keep their accessible text (see `tex-text.js`), the KaTeX drawing
 * and anything else marked `aria-hidden` is dropped, and controls marked
 * `data-no-speech` are skipped. A table is read row by row, its cells
 * separated, so neighbouring cells do not run into one word; list items,
 * paragraphs and headings are kept apart the same way.
 * @param {Element | null | undefined} el
 * @returns {string}
 */
export function speechText(el) {
  if (!el) return '';
  const copy = /** @type {Element} */ (el.cloneNode(true));
  copy
    .querySelectorAll('.katex-html, annotation, [aria-hidden="true"], [data-no-speech]')
    .forEach((node) => node.remove());
  const doc = copy.ownerDocument;
  copy.querySelectorAll('th, td, caption').forEach((cell) => cell.append(doc.createTextNode(CELL)));
  copy
    .querySelectorAll('tr, li, p, h1, h2, h3, h4, h5, h6')
    .forEach((block) => block.append(doc.createTextNode(ROW)));
  return spokenMath(copy.textContent ?? '');
}

/** A run of dots, typed or as the one character. */
const DOTS = '(?:\\.{2,}|…)';

/** `3, 6, 9, ...`: dots after a comma, with the punctuation around them. */
const RUN_ON = new RegExp(`\\s*[,;]\\s*${DOTS}\\s*[,;.]?\\s*`, 'g');

/** `13,33…`, `nghìn...`: dots written against the word or number before. */
const TRAILING = new RegExp(`(?<=[\\p{L}\\p{N}])${DOTS}\\s*`, 'gu');

/** The last item of a list, when that item is itself a blank (`… cm`). */
const BLANK_ITEM = new RegExp(`(?:^|[,;.\u2063\u2064])\\s*${DOTS}[^,;.\u2063\u2064]*$`);

/**
 * A division colon has a space on both sides, between numbers, brackets or
 * blanks: `18 : 3`, `18 : chỗ trống`.
 */
const DIVISION = new RegExp(`(\\d|\\)|${blank})\\s+:\\s+(?=[\\d(]|${blank})`, 'g');

/**
 * The pause that replaces dots which only say "and so on".
 * @param {string} rest the text after the dots
 */
function pause(rest) {
  if (!rest || /^[.,;:!?)\u2063\u2064]/.test(rest)) return '';
  return /^\p{Lu}/u.test(rest) ? '. ' : ', ';
}

/**
 * Dots as a child should hear them. Standing for something to fill in
 * (`7 ... 4`, `68 − ... = 25`) they are read `chỗ trống`; carrying a list on
 * (`3, 6, 9, ...`) or trailing off (`13,33…`) they are only a pause. The box
 * `□` is read `ô trống`.
 * @param {string} text
 */
function spokenBlanks(text) {
  return text
    .replace(RUN_ON, (run, /** @type {number} */ at) =>
      BLANK_ITEM.test(text.slice(0, at)) ? run : pause(text.slice(at + run.length)),
    )
    .replace(TRAILING, (run, /** @type {number} */ at, /** @type {string} */ whole) =>
      pause(whole.slice(at + run.length)),
    )
    .replace(new RegExp(DOTS, 'g'), ` ${blank} `)
    .replace(/□/g, ` ${emptyBox} `)
    .replace(
      / +(?=[.,;:!?)](?:\s|$))/g,
      (gap, /** @type {number} */ at, /** @type {string} */ whole) =>
        whole.slice(0, at).endsWith(blank) || whole.slice(0, at).endsWith(emptyBox) ? '' : gap,
    );
}

/**
 * Plain text tidied for a speech voice: the signs a voice may skip or read in
 * another language become words, the way a child reads them (6 × 3 → 6 nhân 3,
 * 18 : 3 → 18 chia 3), digit groups join (1 000 → 1000) so the number is read
 * whole, unit symbols become words (`cm²` → xăng-ti-mét vuông) and the
 * separators `speechText` adds collapse. A blank written as dots is read
 * `chỗ trống` (see `spokenBlanks`).
 * @param {string} text
 * @returns {string}
 */
export function spokenMath(text) {
  return spokenBlanks(spokenUnits(text))
    .replace(/[\s\u2063\u2064]+$/, '')
    .replace(/(\d)[\u202f\u00a0 ](?=\d{3}(?!\d))/g, '$1')
    .replace(/\s*[×✕]\s*/g, ' nhân ')
    .replace(/\s*÷\s*/g, ' chia ')
    .replace(DIVISION, '$1 chia ')
    .replace(/([.,;:!?]?)[\s\u2063\u2064]*[\u2063\u2064][\s\u2063\u2064]*/g, (run, mark) =>
      mark ? `${mark} ` : run.includes(ROW) ? '. ' : ', ',
    )
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * What the read-aloud button says for a piece of rendered rich text, such as a
 * hint, without needing it in the page.
 * @param {string} html
 * @returns {string}
 */
export function htmlSpeech(html) {
  return spokenMath(htmlText(html));
}

/** An option that is a list going on: `0; 1; 2; ...`. */
const OPEN_LIST = new RegExp(`[,;]\\s*${DOTS}\\s*$`);

/**
 * One option or item, without the full stop it may end in. A list that goes on
 * says so here, since another option may be the same list ending there.
 * @param {string} html
 */
function itemSpeech(html) {
  const text = htmlText(html);
  if (text in signNames) return signNames[text];
  const spoken = spokenMath(text).replace(/\.$/, '');
  return OPEN_LIST.test(text) ? `${spoken}, ${andSoOn}` : spoken;
}

/** Sentences joined with a full stop, so the voice rests between them. @param {string[]} parts */
function sentences(parts) {
  return parts
    .filter(Boolean)
    .map((part) => (/[.!?:]$/.test(part) ? part : `${part}.`))
    .join(' ');
}

/**
 * What "Nghe" says for an exercise: the prompt, then whatever the child has to
 * choose between, in the order shown on the page. `order` is that order:
 * authored indices of the options, of the items as arranged now, or of the
 * right column of a match.
 *
 * A count exercise is its prompt only. Its picture is drawn from the answer and
 * its number cards contain it, so speaking either would count for the child.
 * @param {import('./content-schema.js').Exercise} exercise rich fields as HTML
 * @param {readonly number[]} [order]
 * @returns {string}
 */
export function exerciseSpeech(exercise, order = []) {
  const prompt = htmlSpeech(exercise.prompt);
  switch (exercise.type) {
    case 'choice':
    case 'multi':
      return sentences([prompt, ...order.map((i) => itemSpeech(exercise.options[i]))]);
    case 'order':
      return sentences([prompt, ...order.map((i) => itemSpeech(exercise.items[i]))]);
    case 'match':
      return sentences([
        prompt,
        `${matchSides.left}:`,
        ...exercise.left.map(itemSpeech),
        `${matchSides.right}:`,
        ...order.map((i) => itemSpeech(exercise.right[i])),
      ]);
    default:
      return prompt;
  }
}
