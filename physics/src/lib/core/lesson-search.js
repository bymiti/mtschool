// Synced from bymiti/mtmath by scripts/sync-core.sh. Do not edit it here; change it in mtmath and sync again.
import { searchFold } from './fold.js';

/**
 * Search on the "Tìm bài" page. The server builds the index and only that page
 * receives it as data; the client derives folded rows from it once. Keep this
 * module free of `#lib/curriculum`, so nothing here pulls the lesson list into a
 * client chunk.
 */

/**
 * What the index needs from the curriculum.
 * @typedef {object} GradeSource
 * @property {number} grade
 * @property {Array<{ slug: string, title: string, lessons: Array<{ slug: string, title: string }> }>} chapters
 */

/**
 * The page's data: lessons nested by grade and chapter, so the parts every
 * lesson of a chapter shares are sent once. A lesson is `[title, slug]`; the
 * title carries its number label ("Bài 24. …") when it has one.
 * @typedef {object} IndexGrade
 * @property {number} grade
 * @property {Array<{ slug: string, title: string, lessons: Array<[string, string]> }>} chapters
 */

/**
 * @typedef {object} Row
 * @property {string} title
 * @property {number | null} number the N of "Bài N", null for an unnumbered lesson
 * @property {number} grade
 * @property {string} chapter chapter title
 * @property {string} path root-relative lesson path, ready for `resolve()`
 * @property {string} key searchable words of the title, number label included
 * @property {string} name searchable words of the title after the number label
 * @property {string} chapterKey searchable words of the chapter title
 */

/** @typedef {{ lesson: number | null, grade: number | null, text: string }} Query */

/**
 * @param {readonly GradeSource[]} grades
 * @returns {IndexGrade[]}
 */
export function lessonIndex(grades) {
  return grades.map((g) => ({
    grade: g.grade,
    chapters: g.chapters.map((c) => ({
      slug: c.slug,
      title: c.title,
      lessons: c.lessons.map((l) => [l.title, l.slug]),
    })),
  }));
}

/**
 * Folded text with punctuation turned into single spaces: "Bài 24. Hàm số" → "bai 24 ham so".
 * @param {string} text
 */
function words(text) {
  return searchFold(text)
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

/**
 * One row per lesson, in book order.
 * @param {readonly IndexGrade[]} index
 * @returns {Row[]}
 */
export function lessonRows(index) {
  return index.flatMap((g) =>
    g.chapters.flatMap((c) => {
      const chapterKey = words(c.title);
      return c.lessons.map(([title, slug]) => {
        const key = words(title);
        const label = /^bai (\d+)\b/.exec(key);
        return {
          title,
          number: label ? Number(label[1]) : null,
          grade: g.grade,
          chapter: c.title,
          path: `/lop-${g.grade}/${c.slug}/${slug}/`,
          key,
          name: label ? key.slice(label[0].length).trim() : key,
          chapterKey,
        };
      });
    }),
  );
}

/**
 * Reads "bài 24 lớp 8", in any order and with or without diacritics or spaces
 * before the numbers. What is left is the text to look for. A trailing "lớp"
 * whose number is still to be typed is dropped, so the list does not go blank.
 * @param {string} input
 * @returns {Query}
 */
export function parseQuery(input) {
  let text = words(input);
  /** @param {RegExp} pattern */
  const take = (pattern) => {
    const m = pattern.exec(text);
    if (!m) return null;
    text = `${text.slice(0, m.index)} ${text.slice(m.index + m[0].length)}`
      .replace(/ +/g, ' ')
      .trim();
    return Number(m[1]);
  };
  const grade = take(/\blop ?(\d+)\b/);
  const lesson = take(/\bbai ?(\d+)\b/);
  text = text.replace(/(^| )lop$/, '');
  return { lesson, grade, text };
}

/**
 * Whether a query asks for nothing yet: blank, only punctuation, or a "lớp"
 * still waiting for its number.
 * @param {string} input
 */
export function isOpenQuery(input) {
  const { lesson, grade, text } = parseQuery(input);
  return lesson === null && grade === null && !text;
}

/**
 * A query to show as an example, "bài 24 lớp 8", taken from the middle of the
 * site's own lessons so that it always finds one. Null without numbered lessons.
 * @param {readonly Row[]} rows
 * @returns {string | null}
 */
export function exampleQuery(rows) {
  const numbered = rows.filter((r) => r.number !== null);
  const row = numbered[Math.floor(numbered.length / 2)];
  return row ? `bài ${row.number} lớp ${row.grade}` : null;
}

/** @param {string} key @param {string} text whether `text` starts at a word of `key` */
const startsWord = (key, text) => ` ${key} `.includes(` ${text}`);

/**
 * How well a row matches the text, lower is better: its name starts with the
 * text, holds it, has all its words, or only does so with the chapter title.
 * @param {Row} row
 * @param {string} text
 * @returns {number | null} null when some word is missing
 */
function rank(row, text) {
  if (!text || row.name.startsWith(text)) return 0;
  if (startsWord(row.key, text)) return 1;
  // Words before the last are finished, so "da" does not match "dai".
  const parts = text.split(' ').map((w, i, all) => (i < all.length - 1 ? `${w} ` : w));
  if (parts.every((w) => startsWord(row.key, w))) return 2;
  if (parts.every((w) => startsWord(`${row.key} ${row.chapterKey}`, w))) return 3;
  return null;
}

/**
 * The lessons a query asks for, best match first and in book order among equals;
 * none for an empty query.
 * @param {readonly Row[]} rows
 * @param {string} input
 * @returns {Row[]}
 */
export function searchLessons(rows, input) {
  if (isOpenQuery(input)) return [];
  const { lesson, grade, text } = parseQuery(input);
  /** @type {Array<{ row: Row, score: number }>} */
  const hits = [];
  for (const row of rows) {
    if (grade !== null && row.grade !== grade) continue;
    if (lesson !== null && row.number !== lesson) continue;
    const score = rank(row, text);
    if (score !== null) hits.push({ row, score });
  }
  return hits.sort((a, b) => a.score - b.score).map((h) => h.row);
}
