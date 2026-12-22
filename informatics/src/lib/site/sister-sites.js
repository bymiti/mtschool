/**
 * The other subject sites, published beside this one on the same host. Links to them leave the
 * app's base path: use them as plain hrefs with `rel="external"`, never through `resolve()`.
 * @type {readonly { site: string, subject: string }[]}
 */
export const sisterSites = [
  { site: 'mtmath', subject: 'Toán' },
  { site: 'mtphysics', subject: 'Vật lí' },
  { site: 'mtchemistry', subject: 'Hoá học' },
  { site: 'mtbiology', subject: 'Sinh học' },
];

/**
 * Host-relative address of a sister site's home page.
 * @param {string} site
 */
export const sisterHref = (site) => `/${site}/`;
