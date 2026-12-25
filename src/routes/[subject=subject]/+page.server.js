import { error } from '@sveltejs/kit';
import { errorPage } from '#lib/core/copy.vi.js';
import { gradeSummary } from '#lib/core/grade-summary.js';
import { SUBJECTS } from '#lib/core/subjects.js';
import { grades, gradeView, strands } from '#lib/curriculum/index.server.js';
import { hubPath } from '#lib/dsa/lessons/paths.js';

/** @type {import('./$types').EntryGenerator} */
export function entries() {
  return SUBJECTS.map((s) => ({ subject: s.slug }));
}

/** @type {import('./$types').PageServerLoad} */
export function load({ params: { subject } }) {
  const summaries = grades(subject).flatMap((g) => {
    const view = gradeView(subject, g.grade);
    return view ? [gradeSummary(view)] : [];
  });
  if (!summaries.length) error(404, errorPage.notFound);
  return {
    subject,
    grades: summaries,
    strands: strands(subject).map((s) => s.slug),
    extension: subject === 'tin-hoc' ? hubPath() : null,
  };
}
