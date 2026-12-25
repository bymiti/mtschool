import { findLesson } from '#lib/dsa/curriculum/index.js';
import { lessonPath as dsaLessonPath } from '#lib/dsa/lessons/paths.js';
import { gradeNumber, gradeSlug } from './index.js';
import links from './tin-hoc/dsa-links.json';

/**
 * The lessons of the algorithm extension that go deeper into a textbook lesson.
 * Only Tin học has any. Server only: the extension's curriculum must not reach
 * the browser with a textbook page.
 * @param {string} subject
 * @param {import('./index.js').GradeKey} g
 * @param {string} c chapter slug
 * @param {string} b lesson slug
 * @returns {Array<{ title: string, path: string }>}
 */
export function relatedDsa(subject, g, c, b) {
  if (subject !== 'tin-hoc') return [];
  const key = `${gradeSlug(gradeNumber(g))}/${c}/${b}`;
  const slugs = /** @type {Record<string, string[]>} */ (links)[key] ?? [];
  return slugs.flatMap((slug) => {
    const found = findLesson(slug);
    if (!found) return [];
    return [
      { title: found.lesson.title, path: dsaLessonPath({ topic: found.chapter.slug, slug }) },
    ];
  });
}
