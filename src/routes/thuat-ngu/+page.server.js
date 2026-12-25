import { glossaryIndex } from '#lib/core/glossary-pages.server.js';

/**
 * The term index is built here at prerender time, so it reaches this page as
 * its own data and never as a client chunk the other pages would load.
 * @type {import('./$types').PageServerLoad}
 */
export function load() {
  return { index: glossaryIndex() };
}
