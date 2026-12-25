/**
 * Curriculum accessors over the generated `<mon>/lop-N.json` files. Server only:
 * all subjects together are far larger than a page may load, so pages get the
 * slim views at the end of this file. Array order is book order (activity and
 * review chapters sit between numbered ones), so nothing here sorts by `no`. The
 * lesson order of a subject is grade → chapter → lesson. An unknown subject,
 * grade, chapter or lesson gives an empty list or `undefined`, never a throw.
 */

import { SUBJECTS } from '#lib/core/subjects.js';
import { chapterPath, gradeNumber, gradeSlug, lessonPath } from './index.js';

/** @typedef {import('./index.js').GradeKey} GradeKey */
/** @typedef {import('./index.js').Grade} Grade */
/** @typedef {import('./index.js').Chapter} Chapter */
/** @typedef {import('./index.js').Lesson} Lesson */
/** @typedef {import('./index.js').LessonRef} LessonRef */
/** @typedef {import('./index.js').Strand} Strand */
/** @typedef {import('./index.js').RefView} RefView */
/** @typedef {import('./index.js').ChapterCardView} ChapterCardView */
/** @typedef {import('./index.js').GradeView} GradeView */
/** @typedef {import('./index.js').ChapterView} ChapterView */
/** @typedef {import('./index.js').LessonView} LessonView */
/** @typedef {import('./index.js').StrandView} StrandView */

const gradeModules = /** @type {Record<string, Grade>} */ (
  import.meta.glob('./*/lop-*.json', { eager: true, import: 'default' })
);

/** Grades of each subject, in ascending order. @type {Map<string, Grade[]>} */
const bySubject = new Map(
  SUBJECTS.map(({ slug }) => [
    slug,
    Object.entries(gradeModules)
      .filter(([path]) => path.startsWith(`./${slug}/`))
      .map(([, g]) => g)
      .sort((a, b) => a.grade - b.grade),
  ]),
);

/**
 * Lesson modules that exist on disk, as `<mon>/lop-N/<chuong>/<bai>`. Not eager:
 * only the keys are read, so nothing here loads lesson code.
 */
const contentKeys = new Set(
  Object.keys(import.meta.glob('/src/lib/lessons/*/*/*/*/content.vi.js')).map((key) =>
    key.replace(/^\/src\/lib\/lessons\//, '').replace(/\/content\.vi\.js$/, ''),
  ),
);

/** Lessons of each subject in reading order. @type {Map<string, LessonRef[]>} */
const ordered = new Map(
  [...bySubject].map(([s, list]) => [
    s,
    list.flatMap((g) =>
      g.chapters.flatMap((c) =>
        c.lessons.map((l) => ({
          grade: g,
          chapter: c,
          lesson: l,
          path: lessonPath(s, g.grade, c.slug, l.slug),
        })),
      ),
    ),
  ]),
);

/** Place of each lesson path in its subject's reading order. */
const positions = new Map(
  [...ordered.values()].flatMap((refs) => refs.map((ref, i) => [ref.path, i])),
);

/**
 * All grades of a subject, in ascending order.
 * @param {string} s subject slug
 * @returns {Grade[]}
 */
export function grades(s) {
  return bySubject.get(s) ?? [];
}

/**
 * @param {string} s subject slug
 * @param {GradeKey} key
 * @returns {Grade | undefined}
 */
export function grade(s, key) {
  const n = gradeNumber(key);
  return grades(s).find((g) => g.grade === n);
}

/**
 * @param {string} s subject slug
 * @param {GradeKey} g
 * @param {string} c chapter slug
 * @returns {Chapter | undefined}
 */
export function chapter(s, g, c) {
  return grade(s, g)?.chapters.find((ch) => ch.slug === c);
}

/**
 * @param {string} s subject slug
 * @param {GradeKey} g
 * @param {string} c chapter slug
 * @param {string} b lesson slug
 * @returns {Lesson | undefined}
 */
export function lesson(s, g, c, b) {
  return chapter(s, g, c)?.lessons.find((l) => l.slug === b);
}

/**
 * Neighbours in the subject's order, crossing chapter and grade boundaries but
 * never into another subject.
 * @param {string} s subject slug
 * @param {GradeKey} g
 * @param {string} c chapter slug
 * @param {string} b lesson slug
 * @returns {{ prev: LessonRef | null, next: LessonRef | null }}
 */
export function prevNext(s, g, c, b) {
  const i = positions.get(lessonPath(s, g, c, b));
  const refs = ordered.get(s);
  if (i === undefined || !refs) return { prev: null, next: null };
  return { prev: refs[i - 1] ?? null, next: refs[i + 1] ?? null };
}

/**
 * Strands of a subject in order of first appearance, each with its chapters
 * across grades.
 * @param {string} s subject slug
 * @returns {Strand[]}
 */
export function strands(s) {
  /** @type {Map<string, Strand>} */
  const bySlug = new Map();
  for (const g of grades(s)) {
    for (const c of g.chapters) {
      let strand = bySlug.get(c.strand);
      if (!strand) bySlug.set(c.strand, (strand = { slug: c.strand, chapters: [] }));
      strand.chapters.push({ grade: g, chapter: c });
    }
  }
  return [...bySlug.values()];
}

/**
 * `live` once the lesson's `content.vi.js` exists, otherwise `stub`.
 * @param {string} s subject slug
 * @param {GradeKey} g
 * @param {string} c chapter slug
 * @param {string} b lesson slug
 * @returns {'live' | 'stub'}
 */
export function lessonStatus(s, g, c, b) {
  return contentKeys.has(`${s}/${gradeSlug(gradeNumber(g))}/${c}/${b}`) ? 'live' : 'stub';
}

// The slim views that pages receive as data. They leave out the authoring notes
// and everything else a page does not show.

/**
 * @param {string} s
 * @param {number} g
 * @param {Chapter} c
 * @returns {ChapterCardView}
 */
function cardOf(s, g, c) {
  return {
    grade: g,
    path: chapterPath(s, g, c.slug),
    label: c.label,
    title: c.title,
    volume: c.volume,
    live: c.lessons.filter((l) => lessonStatus(s, g, c.slug, l.slug) === 'live').length,
    lessons: c.lessons.map((l) => lessonPath(s, g, c.slug, l.slug)),
  };
}

/**
 * @param {string} s subject slug
 * @param {GradeKey} g
 * @param {string} c chapter slug
 * @returns {ChapterCardView | undefined}
 */
export function chapterCard(s, g, c) {
  const found = chapter(s, g, c);
  return found && cardOf(s, gradeNumber(g), found);
}

/**
 * @param {string} s subject slug
 * @param {GradeKey} key
 * @returns {GradeView | undefined}
 */
export function gradeView(s, key) {
  const g = grade(s, key);
  return (
    g && {
      subject: s,
      grade: g.grade,
      volumes: g.volumes,
      chapters: g.chapters.map((c) => cardOf(s, g.grade, c)),
    }
  );
}

/**
 * @param {string} s subject slug
 * @param {GradeKey} g
 * @param {string} c chapter slug
 * @returns {ChapterView | undefined}
 */
export function chapterView(s, g, c) {
  const found = chapter(s, g, c);
  const repeated = grade(s, g)?.chapters.some((x) => x !== found && x.title === found?.title);
  return (
    found && {
      subject: s,
      grade: gradeNumber(g),
      slug: found.slug,
      label: found.label,
      title: found.title,
      ...(repeated ? { volume: found.volume } : {}),
      lessons: found.lessons.map((l) => ({
        slug: l.slug,
        title: l.title,
        kind: l.kind,
        live: lessonStatus(s, g, c, l.slug) === 'live',
        path: lessonPath(s, g, c, l.slug),
      })),
    }
  );
}

/**
 * @param {LessonRef | null} ref
 * @returns {RefView | null}
 */
const refView = (ref) => ref && { path: ref.path, lesson: { title: ref.lesson.title } };

/**
 * @param {string} s subject slug
 * @param {GradeKey} g
 * @param {string} c chapter slug
 * @param {string} b lesson slug
 * @returns {LessonView | undefined}
 */
export function lessonView(s, g, c, b) {
  const ch = chapter(s, g, c);
  const l = lesson(s, g, c, b);
  if (!ch || !l) return undefined;
  const { prev, next } = prevNext(s, g, c, b);
  return {
    subject: s,
    grade: { grade: gradeNumber(g) },
    chapter: { slug: ch.slug, label: ch.label, title: ch.title },
    lesson: { slug: l.slug, title: l.title, kind: l.kind },
    prev: refView(prev),
    next: refView(next),
  };
}

/**
 * @param {string} s subject slug
 * @param {string} slug strand slug
 * @returns {StrandView | undefined}
 */
export function strandView(s, slug) {
  const strand = strands(s).find((x) => x.slug === slug);
  return (
    strand && {
      subject: s,
      slug,
      chapters: strand.chapters.map(({ grade: g, chapter: c }) => cardOf(s, g.grade, c)),
    }
  );
}
