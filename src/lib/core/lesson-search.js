import { lessonPath } from '#lib/curriculum/index.js';
import { searchFold } from './fold.js';

/**
 * Search on the "Tìm bài" page. The server builds the index and only that page
 * receives it as data; the client derives folded rows from it once. Keep this
 * module free of `#lib/curriculum/index.server.js` and `#lib/dsa/`, so nothing
 * here pulls a lesson list into a client chunk.
 */

/** @typedef {import('./subjects.js').SubjectSlug} SubjectSlug */

/**
 * A chapter of a textbook, or a topic of the algorithm lessons.
 * @typedef {{ slug: string, title: string, lessons: Array<{ slug: string, title: string }> }} ChapterSource
 */

/**
 * What the index needs from the curricula: a subject's textbook grades, or the
 * topics of lessons that belong to no grade, with the path they sit under.
 * @typedef {{ subject: SubjectSlug, grades: readonly { grade: number, chapters: readonly ChapterSource[] }[] }
 *   | { subject: SubjectSlug, root: string, topics: readonly ChapterSource[] }} SubjectSource
 */

/**
 * A lesson is `[title, slug]`; the title carries its number label ("Bài 24. …")
 * when it has one.
 * @typedef {{ slug: string, title: string, lessons: Array<[string, string]> }} IndexChapter
 */

/** @typedef {{ grade: number, chapters: IndexChapter[] }} IndexGrade */

/**
 * The page's data: lessons nested by subject, grade and chapter, so the parts
 * every lesson of a chapter shares are sent once. `root` is the root-relative
 * path in front of `<topic>/<lesson>/`.
 * @typedef {{ subject: SubjectSlug, grades: IndexGrade[] }
 *   | { subject: SubjectSlug, root: string, topics: IndexChapter[] }} IndexSubject
 */

/**
 * @typedef {object} Row
 * @property {string} title
 * @property {number | null} number the N of "Bài N", null for an unnumbered lesson
 * @property {SubjectSlug} subject
 * @property {number | null} grade null for a lesson that belongs to no grade
 * @property {string} chapter chapter or topic title
 * @property {string} path root-relative lesson path, ready for `resolve()`
 * @property {string} key searchable words of the title, number label included
 * @property {string} name searchable words of the title after the number label
 * @property {string} chapterKey searchable words of the chapter title
 */

/** @typedef {{ lesson: number | null, grade: number | null, text: string }} Query */

/**
 * @param {ChapterSource} c
 * @returns {IndexChapter}
 */
const indexChapter = (c) => ({
  slug: c.slug,
  title: c.title,
  lessons: c.lessons.map((l) => [l.title, l.slug]),
});

/**
 * @param {readonly SubjectSource[]} subjects
 * @returns {IndexSubject[]}
 */
export function lessonIndex(subjects) {
  return subjects.map((s) =>
    'topics' in s
      ? { subject: s.subject, root: s.root, topics: s.topics.map(indexChapter) }
      : {
          subject: s.subject,
          grades: s.grades.map((g) => ({
            grade: g.grade,
            chapters: g.chapters.map(indexChapter),
          })),
        },
  );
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
 * @param {SubjectSlug} subject
 * @param {number | null} grade
 * @param {IndexChapter} c
 * @param {(slug: string) => string} pathOf the path of one of the chapter's lessons
 * @returns {Row[]}
 */
function chapterRows(subject, grade, c, pathOf) {
  const chapterKey = words(c.title);
  return c.lessons.map(([title, slug]) => {
    const key = words(title);
    // "Bài 12A" and "Bài 12B" are two lessons that share the number 12.
    const label = /^bai (\d+)[ab]?\b/.exec(key);
    return {
      title,
      number: label ? Number(label[1]) : null,
      subject,
      grade,
      chapter: c.title,
      path: pathOf(slug),
      key,
      name: label ? key.slice(label[0].length).trim() : key,
      chapterKey,
    };
  });
}

/**
 * One row per lesson, by subject and then in book order.
 * @param {readonly IndexSubject[]} index
 * @returns {Row[]}
 */
export function lessonRows(index) {
  return index.flatMap((s) =>
    'topics' in s
      ? s.topics.flatMap((c) =>
          chapterRows(s.subject, null, c, (slug) => `${s.root}${c.slug}/${slug}/`),
        )
      : s.grades.flatMap((g) =>
          g.chapters.flatMap((c) =>
            chapterRows(s.subject, g.grade, c, (slug) =>
              lessonPath(s.subject, g.grade, c.slug, slug),
            ),
          ),
        ),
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
 * A query to show as an example, "bài 24 lớp 8", taken from the middle of one
 * subject's lessons so that it always finds one there. Null when the subject has
 * no numbered lesson.
 * @param {readonly Row[]} rows
 * @param {SubjectSlug} [subject]
 * @returns {string | null}
 */
export function exampleQuery(rows, subject = 'toan') {
  const numbered = rows.filter(
    (r) => r.subject === subject && r.number !== null && r.grade !== null,
  );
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
 * none for an empty query. A lesson without a grade never matches a "lớp N" query.
 * @param {readonly Row[]} rows
 * @param {string} input
 * @param {SubjectSlug | null} [subject] only this subject's lessons; null for all
 * @returns {Row[]}
 */
export function searchLessons(rows, input, subject = null) {
  if (isOpenQuery(input)) return [];
  const { lesson, grade, text } = parseQuery(input);
  /** @type {Array<{ row: Row, score: number }>} */
  const hits = [];
  for (const row of rows) {
    if (subject !== null && row.subject !== subject) continue;
    if (grade !== null && row.grade !== grade) continue;
    if (lesson !== null && row.number !== lesson) continue;
    const score = rank(row, text);
    if (score !== null) hits.push({ row, score });
  }
  return hits.sort((a, b) => a.score - b.score).map((h) => h.row);
}
