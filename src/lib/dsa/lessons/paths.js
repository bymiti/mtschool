import { findLesson, lessonOrder } from '#lib/dsa/curriculum/index.js';

/** Where the extension lives in the site; nothing else writes this prefix. */
const ROOT = '/tin-hoc/chuyen-sau';

/** Path of the extension's home page, with its three levels. */
export function hubPath() {
  return `${ROOT}/`;
}

/** Path of the glossary page that holds the extension's terms, each at the anchor `#<id>`. */
export function glossaryPath() {
  return '/thuat-ngu/tin-hoc/';
}

/**
 * Path of a lesson page.
 * @param {{ topic: string, slug: string }} lesson
 */
export function lessonPath(lesson) {
  return `${ROOT}/${lesson.topic}/${lesson.slug}/`;
}

/**
 * The lessons before and after `slug` in curriculum order, as `{ title, path }`; undefined at
 * either end of the curriculum. Lesson pages link these, so the "next lesson" link always names
 * the lesson `nextTeaser` describes.
 * @param {string} slug
 */
export function lessonNeighbors(slug) {
  const at = lessonOrder.indexOf(slug);
  /** @param {string | undefined} s */
  const link = (s) => {
    const entry = s === undefined ? undefined : findLesson(s);
    return (
      entry && {
        title: entry.lesson.title,
        path: lessonPath({ topic: entry.chapter.slug, slug: entry.lesson.slug }),
      }
    );
  };
  return at === -1
    ? { prev: undefined, next: undefined }
    : { prev: link(lessonOrder[at - 1]), next: link(lessonOrder[at + 1]) };
}

/**
 * Topic hub path with the trailing slash the prerendered directory needs;
 * `resolve('/[topic]', …)` would drop it.
 * @param {string} topic
 */
export function topicPath(topic) {
  return `${ROOT}/${topic}/`;
}
