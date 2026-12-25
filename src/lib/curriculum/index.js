/**
 * Curriculum types, slugs and path builders. Safe in browser code: it holds no
 * curriculum data. The data and its accessors are in `index.server.js`, and pages
 * receive the slim views below from their server loads.
 */

/** @typedef {'theory' | 'practice' | 'review' | 'activity' | 'chuyen-de'} LessonKind */

/**
 * `keyIdeas` and `interactiveIdea` are authoring notes for a lesson that is not
 * written yet; a stub page gets them as a `LessonPlan` from its server load.
 * @typedef {object} Lesson
 * @property {number} no
 * @property {string} title
 * @property {string} slug
 * @property {LessonKind} kind
 * @property {string[]} keyIdeas
 * @property {string} interactiveIdea
 */

/**
 * What a stub page announces about a lesson that is not written yet.
 * @typedef {object} LessonPlan
 * @property {string[]} ideas
 * @property {string} preview
 */

/**
 * @typedef {object} Chapter
 * @property {number} no
 * @property {string} label
 * @property {string} title
 * @property {string} slug
 * @property {string} strand
 * @property {string} volume
 * @property {Lesson[]} lessons
 */

/**
 * @typedef {object} Grade
 * @property {number} grade
 * @property {string[]} volumes
 * @property {Chapter[]} chapters
 */

/**
 * @typedef {object} LessonRef
 * @property {Grade} grade
 * @property {Chapter} chapter
 * @property {Lesson} lesson
 * @property {string} path
 */

/** @typedef {number | string} GradeKey A grade number or its `lop-N` route slug. */

/** @typedef {{ slug: string, chapters: Array<{ grade: Grade, chapter: Chapter }> }} Strand */

/** @typedef {{ path: string, lesson: { title: string } }} RefView A link to a neighbouring lesson. */

/**
 * What a chapter card shows. `lessons` holds root-relative lesson paths, which
 * the card needs to read the learner's progress.
 * @typedef {object} ChapterCardView
 * @property {number} grade
 * @property {string} path
 * @property {string} label
 * @property {string} title
 * @property {string} volume
 * @property {number} live how many of the lessons are written
 * @property {string[]} lessons
 */

/**
 * @typedef {object} GradeView
 * @property {string} subject
 * @property {number} grade
 * @property {string[]} volumes
 * @property {ChapterCardView[]} chapters
 */

/**
 * @typedef {object} ChapterView
 * @property {string} subject
 * @property {number} grade
 * @property {string} slug
 * @property {string} label
 * @property {string} title
 * @property {string} [volume] only when another chapter of the grade has the same title
 * @property {Array<{ slug: string, title: string, kind: LessonKind, live: boolean, path: string }>} lessons
 */

/**
 * @typedef {object} LessonView
 * @property {string} subject
 * @property {{ grade: number }} grade
 * @property {{ slug: string, label: string, title: string }} chapter
 * @property {{ slug: string, title: string, kind: LessonKind }} lesson
 * @property {RefView | null} prev
 * @property {RefView | null} next
 */

/** @typedef {{ subject: string, slug: string, chapters: ChapterCardView[] }} StrandView */

/** @param {number} n */
export function gradeSlug(n) {
  return `lop-${n}`;
}

/**
 * @param {GradeKey} key
 * @returns {number} NaN when the key is neither a number nor `lop-N`
 */
export function gradeNumber(key) {
  if (typeof key === 'number') return key;
  const m = /^lop-(\d+)$/.exec(key);
  return m ? Number(m[1]) : NaN;
}

// Every path below is root-relative with a trailing slash, ready for `resolve()`.

/**
 * The page of one class, with all its subjects.
 * @param {GradeKey} g
 */
export function classPath(g) {
  return `/${gradeSlug(gradeNumber(g))}/`;
}

/** @param {string} s subject slug */
export function subjectPath(s) {
  return `/${s}/`;
}

/**
 * @param {string} s subject slug
 * @param {GradeKey} g
 */
export function gradePath(s, g) {
  return `/${s}/${gradeSlug(gradeNumber(g))}/`;
}

/**
 * @param {string} s subject slug
 * @param {GradeKey} g
 * @param {string} c chapter slug
 */
export function chapterPath(s, g, c) {
  return `${gradePath(s, g)}${c}/`;
}

/**
 * @param {string} s subject slug
 * @param {GradeKey} g
 * @param {string} c chapter slug
 * @param {string} b lesson slug
 */
export function lessonPath(s, g, c, b) {
  return `${chapterPath(s, g, c)}${b}/`;
}

/**
 * @param {string} s subject slug
 * @param {string} slug strand slug
 */
export function strandPath(s, slug) {
  return `/${s}/${slug}/`;
}

/**
 * The chapter's title, with its part of the book when the title alone would not
 * tell it from another chapter of the grade.
 * @param {Pick<ChapterView, 'title' | 'volume'>} c
 */
export function chapterName(c) {
  return c.volume ? `${c.title} · ${c.volume}` : c.title;
}
