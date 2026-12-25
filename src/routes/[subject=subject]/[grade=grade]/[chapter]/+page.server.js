import { error } from '@sveltejs/kit';
import { errorPage } from '#lib/core/copy.vi.js';
import { lessonContents } from '#lib/core/lesson-contents.server.js';
import { SUBJECTS } from '#lib/core/subjects.js';
import { gradeSlug } from '#lib/curriculum/index.js';
import { chapterView, grades } from '#lib/curriculum/index.server.js';

/** @type {import('./$types').EntryGenerator} */
export function entries() {
  return SUBJECTS.flatMap(({ slug: subject }) =>
    grades(subject).flatMap((g) =>
      g.chapters.map((c) => ({ subject, grade: gradeSlug(g.grade), chapter: c.slug })),
    ),
  );
}

/**
 * `practiceCounts` is the number of exercises in each written lesson of the
 * chapter, by lesson slug; the lesson content itself never ships to the hub.
 * @type {import('./$types').PageServerLoad}
 */
export function load({ params }) {
  const chapter = chapterView(params.subject, params.grade, params.chapter);
  if (!chapter) error(404, errorPage.notFound);
  /** @type {Record<string, number>} */
  const practiceCounts = {};
  for (const { slug } of chapter.lessons) {
    const content = lessonContents[`${params.subject}/${params.grade}/${chapter.slug}/${slug}`];
    if (content) practiceCounts[slug] = content.practice.length;
  }
  return { chapter, practiceCounts };
}
