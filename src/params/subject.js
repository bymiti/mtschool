import { SUBJECTS } from '#lib/core/subjects.js';

const known = new Set(SUBJECTS.map((s) => /** @type {string} */ (s.slug)));

/**
 * Matches a subject route segment (`toan`, `vat-li`, ...).
 * @param {string} param
 * @returns {string | undefined}
 */
export function subject(param) {
  return known.has(param) ? param : undefined;
}
