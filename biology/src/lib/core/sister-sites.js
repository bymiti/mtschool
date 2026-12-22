// Synced from bymiti/mtmath by scripts/sync-core.sh. Do not edit it here; change it in mtmath and sync again.
/**
 * The five subject sites, published side by side on one host. Links between them
 * leave the app's base path: use them as plain hrefs with `rel="external"`,
 * never through `resolve()`.
 */

/** @typedef {{ site: string, subject: string }} SubjectSite */

/** @type {readonly SubjectSite[]} */
export const SUBJECT_SITES = [
  { site: 'mtmath', subject: 'Toán' },
  { site: 'mtphysics', subject: 'Vật lí' },
  { site: 'mtchemistry', subject: 'Hoá học' },
  { site: 'mtbiology', subject: 'Sinh học' },
  { site: 'mtinformatics', subject: 'Tin học' },
];

/**
 * The sites other than `own`.
 * @param {string} own this site's name, `site.title` in site.vi.js
 */
export function sisterSites(own) {
  return SUBJECT_SITES.filter((s) => s.site !== own);
}

/** @param {string} site */
export function subjectOf(site) {
  return SUBJECT_SITES.find((s) => s.site === site)?.subject ?? site;
}

/**
 * Host-relative address of a page on a sister site.
 * @param {string} site
 * @param {string} [path] root-relative inside that site, with both slashes
 */
export function sisterHref(site, path = '/') {
  return `/${site}${path}`;
}
