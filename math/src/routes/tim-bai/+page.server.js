import { grades } from '#lib/curriculum/index.js';
import { lessonIndex } from '#lib/core/lesson-search.js';

/**
 * The lesson index is built here at prerender time, so it reaches this page as
 * its own data and never as a client chunk the other pages would load.
 * @type {import('./$types').PageServerLoad}
 */
export function load() {
  return { index: lessonIndex(grades()) };
}
