import { glossarySections } from '#lib/core/glossary-pages.server.js';
import { SUBJECTS } from '#lib/core/subjects.js';

/** @type {import('./$types').EntryGenerator} */
export function entries() {
  return SUBJECTS.map(({ slug }) => ({ subject: slug }));
}

/**
 * The glossary is built here at prerender time, so its data reaches the page
 * as `__data.json` and never as a client chunk.
 * @type {import('./$types').PageServerLoad}
 */
export function load({ params }) {
  const subject = /** @type {import('#lib/core/subjects.js').SubjectSlug} */ (params.subject);
  return { subject, sections: glossarySections(subject) };
}
