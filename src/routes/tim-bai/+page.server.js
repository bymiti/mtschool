import { chapterView, grades } from '#lib/curriculum/index.server.js';
import { chapterName } from '#lib/curriculum/index.js';
import { lessonIndex } from '#lib/core/lesson-search.js';
import { SUBJECTS } from '#lib/core/subjects.js';
import { chapters } from '#lib/dsa/curriculum/index.js';
import { hubPath } from '#lib/dsa/lessons/paths.js';

/**
 * A subject's textbook grades with, per lesson, whether it is written. A chapter
 * title that repeats in its grade carries the part of the book it is in.
 * @param {import('#lib/core/subjects.js').SubjectSlug} subject
 */
const textbook = (subject) => ({
  subject,
  grades: grades(subject).map((g) => ({
    grade: g.grade,
    chapters: g.chapters
      .flatMap((c) => chapterView(subject, g.grade, c.slug) ?? [])
      .map((c) => ({ ...c, title: chapterName(c) })),
  })),
});

/**
 * The lesson index is built here at prerender time, so it reaches this page as
 * its own data and never as a client chunk the other pages would load.
 * @type {import('./$types').PageServerLoad}
 */
export function load() {
  return {
    index: lessonIndex([
      ...SUBJECTS.map(({ slug }) => textbook(slug)),
      { subject: 'tin-hoc', root: hubPath(), topics: chapters },
    ]),
  };
}
