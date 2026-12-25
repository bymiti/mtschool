import { error } from '@sveltejs/kit';
import { errorPage } from '#lib/core/copy.vi.js';
import { SUBJECTS } from '#lib/core/subjects.js';
import { strands, strandView } from '#lib/curriculum/index.server.js';

/** @type {import('./$types').EntryGenerator} */
export function entries() {
  return SUBJECTS.flatMap(({ slug: subject }) =>
    strands(subject).map((s) => ({ subject, strand: s.slug })),
  );
}

/**
 * The route accepts the strands of every subject, so one of another subject
 * gets its 404 here.
 * @type {import('./$types').PageServerLoad}
 */
export function load({ params }) {
  const strand = strandView(params.subject, params.strand);
  if (!strand) error(404, errorPage.notFound);
  return { strand };
}
