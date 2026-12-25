import { lessons } from '#lib/dsa/lessons/registry.js';

/**
 * Only the fields the home list shows: the page links every lesson, so one more field, such as
 * the intro a topic hub shows, is paid for once per lesson in the page's HTML.
 * @type {import('./$types').PageServerLoad}
 */
export function load() {
  return {
    lessons: lessons.map(({ topic, slug, title, level, practice }) => ({
      topic,
      slug,
      title,
      level,
      questions: practice?.length ?? 0,
    })),
  };
}
