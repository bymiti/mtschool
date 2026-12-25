import { error } from '@sveltejs/kit';
import { errorPage } from '#lib/core/copy.vi.js';
import { termsByGrade } from '#lib/core/glossary.js';
import { SUBJECTS } from '#lib/core/subjects.js';
import { gradeSlug } from '#lib/curriculum/index.js';
import { grades, gradeView } from '#lib/curriculum/index.server.js';

/** @type {import('./$types').EntryGenerator} */
export function entries() {
  return SUBJECTS.flatMap(({ slug: subject }) =>
    grades(subject).map((g) => ({ subject, grade: gradeSlug(g.grade) })),
  );
}

/** @type {import('./$types').PageServerLoad} */
export function load({ params }) {
  const view = gradeView(params.subject, params.grade);
  if (!view) error(404, errorPage.notFound);
  const terms = termsByGrade(params.subject).find((section) => section.id === params.grade);
  return { view, hasTerms: !!terms?.entries.length };
}
