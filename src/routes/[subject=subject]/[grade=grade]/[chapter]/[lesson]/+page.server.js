import { error } from '@sveltejs/kit';
import { errorPage } from '#lib/core/copy.vi.js';
import { termsForLesson } from '#lib/core/glossary.js';
import { lessonContents } from '#lib/core/lesson-contents.server.js';
import { renderLesson } from '#lib/core/render-content.server.js';
import { SUBJECTS } from '#lib/core/subjects.js';
import { relatedDsa } from '#lib/curriculum/dsa-links.server.js';
import { gradeSlug } from '#lib/curriculum/index.js';
import { grades, lesson as findLesson, lessonView } from '#lib/curriculum/index.server.js';

/**
 * Every curriculum lesson, written or not: unwritten ones prerender as stubs.
 * @type {import('./$types').EntryGenerator}
 */
export function entries() {
  return SUBJECTS.flatMap(({ slug: subject }) =>
    grades(subject).flatMap((g) =>
      g.chapters.flatMap((c) =>
        c.lessons.map((l) => ({
          subject,
          grade: gradeSlug(g.grade),
          chapter: c.slug,
          lesson: l.slug,
        })),
      ),
    ),
  );
}

/**
 * Renders the lesson's TeX to HTML here, so the client never loads KaTeX for
 * content, and picks the lesson's glossary entries and algorithm lessons, so
 * that data never ships to the client. A stub returns `content: null` and, as
 * `plan`, the authoring notes that a lesson view leaves out.
 * @type {import('./$types').PageServerLoad}
 */
export function load({ params: { subject, grade, chapter, lesson } }) {
  const view = lessonView(subject, grade, chapter, lesson);
  const notes = findLesson(subject, grade, chapter, lesson);
  if (!view || !notes) error(404, errorPage.notFound);
  const content = lessonContents[`${subject}/${grade}/${chapter}/${lesson}`];
  return {
    ...view,
    content: content ? renderLesson(content) : null,
    plan: content ? null : { ideas: notes.keyIdeas, preview: notes.interactiveIdea },
    terms: termsForLesson(subject, view.grade.grade, chapter, lesson),
    related: relatedDsa(subject, grade, chapter, lesson),
  };
}
