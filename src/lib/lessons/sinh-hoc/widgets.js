/**
 * Lazy loaders of this subject's lesson widgets: `widget.svelte` is a lesson's
 * main one, `<name>.widget.svelte` the extras. One map per subject keeps the
 * chunk that lists them small.
 */
export default /** @type {Record<string, () => Promise<{ default: import('svelte').Component<any> }>>} */ (
  import.meta.glob(['./lop-*/*/*/widget.svelte', './lop-*/*/*/*.widget.svelte'])
);
