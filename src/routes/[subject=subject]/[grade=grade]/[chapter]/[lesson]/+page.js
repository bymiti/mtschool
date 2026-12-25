/** @typedef {import('svelte').Component<any>} Component */

/**
 * The widget map of each subject with written lessons. A map lists every lesson
 * of its subject, so a page loads only its own. A widget loads lazily in turn,
 * in its lesson's own chunk.
 * @type {Record<string, () => Promise<{ default: Record<string, () => Promise<{ default: Component }>> }>>}
 */
const loaders = {
  toan: () => import('#lib/lessons/toan/widgets.js'),
  'khoa-hoc-tu-nhien': () => import('#lib/lessons/khoa-hoc-tu-nhien/widgets.js'),
  'vat-li': () => import('#lib/lessons/vat-li/widgets.js'),
  'hoa-hoc': () => import('#lib/lessons/hoa-hoc/widgets.js'),
  'sinh-hoc': () => import('#lib/lessons/sinh-hoc/widgets.js'),
};

/**
 * Loads the widgets in one lesson folder: `widget.svelte` is the main one,
 * `<name>.widget.svelte` the extras.
 * @param {string} subject
 * @param {string} dir `lop-N/<chuong>/<bai>`
 * @returns {Promise<{ widget: Component | null, widgets: Record<string, Component> }>}
 */
async function loadWidgets(subject, dir) {
  /** @type {Component | null} */
  let widget = null;
  /** @type {Record<string, Component>} */
  const widgets = {};
  const modules = (await loaders[subject]?.())?.default ?? {};
  const prefix = `./${dir}/`;
  await Promise.all(
    Object.entries(modules)
      .filter(([path]) => path.startsWith(prefix))
      .map(async ([path, importer]) => {
        const file = path.slice(prefix.length);
        const component = (await importer()).default;
        if (file === 'widget.svelte') widget = component;
        else widgets[file.replace(/\.widget\.svelte$/, '')] = component;
      }),
  );
  return { widget, widgets };
}

/**
 * Everything but the components comes from the server load.
 * @type {import('./$types').PageLoad}
 */
export async function load({ params, data }) {
  if (!data.content) return { ...data, widget: null, widgets: {} };
  const dir = `${params.grade}/${params.chapter}/${params.lesson}`;
  return { ...data, ...(await loadWidgets(params.subject, dir)) };
}
