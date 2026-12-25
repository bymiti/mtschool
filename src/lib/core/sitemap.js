import {
  chapterPath,
  classPath,
  gradePath,
  lessonPath,
  strandPath,
  subjectPath,
} from '#lib/curriculum/index.js';
import { grades, lessonStatus, strands } from '#lib/curriculum/index.server.js';
import { chapters } from '#lib/dsa/curriculum/index.js';
import { hubPath, lessonPath as dsaLessonPath, topicPath } from '#lib/dsa/lessons/paths.js';
import { SUBJECTS } from './subjects.js';

/** @param {string} s subject slug @returns {string[]} the subject's page and every page under it */
function subjectPaths(s) {
  return [
    subjectPath(s),
    ...grades(s).flatMap((g) => [
      gradePath(s, g.grade),
      ...g.chapters.flatMap((c) => [
        chapterPath(s, g.grade, c.slug),
        ...c.lessons
          .filter((l) => lessonStatus(s, g.grade, c.slug, l.slug) === 'live')
          .map((l) => lessonPath(s, g.grade, c.slug, l.slug)),
      ]),
    ]),
    ...strands(s).map((strand) => strandPath(s, strand.slug)),
  ];
}

/**
 * Every page a search engine should index, root-relative with the trailing slash the
 * prerendered directories need. Lessons that are not written yet are left out,
 * because their pages are `noindex`.
 * @returns {string[]}
 */
export function sitemapPaths() {
  const classes = [...new Set(SUBJECTS.flatMap((s) => grades(s.slug).map((g) => g.grade)))];
  return [
    '/',
    '/tim-bai/',
    '/thuat-ngu/',
    ...SUBJECTS.map((s) => `/thuat-ngu/${s.slug}/`),
    ...classes.map(classPath),
    ...SUBJECTS.flatMap((s) => subjectPaths(s.slug)),
    hubPath(),
    ...chapters.flatMap((topic) => [
      topicPath(topic.slug),
      ...topic.lessons.map((l) => dsaLessonPath({ topic: topic.slug, slug: l.slug })),
    ]),
  ];
}

/**
 * The sitemap XML for the given absolute page URLs.
 * @param {string[]} urls
 */
export function sitemapXml(urls) {
  const entries = urls.map((u) => `  <url><loc>${u}</loc></url>\n`).join('');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}</urlset>\n`;
}
