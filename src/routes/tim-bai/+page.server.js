import { grades } from '#lib/curriculum/index.server.js';
import { lessonIndex } from '#lib/core/lesson-search.js';
import { SUBJECTS } from '#lib/core/subjects.js';
import { chapters } from '#lib/dsa/curriculum/index.js';
import { hubPath } from '#lib/dsa/lessons/paths.js';

/**
 * The lesson index is built here at prerender time, so it reaches this page as
 * its own data and never as a client chunk the other pages would load.
 * @type {import('./$types').PageServerLoad}
 */
export function load() {
  return {
    index: lessonIndex([
      ...SUBJECTS.map(({ slug }) => ({ subject: slug, grades: grades(slug) })),
      { subject: 'tin-hoc', root: hubPath(), topics: chapters },
    ]),
  };
}
