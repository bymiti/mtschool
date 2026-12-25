<script>
  import GlossaryIndexPage from '#lib/core/glossary-index-page.svelte';

  let { data } = $props();

  let query = $state('');

  /**
   * Brings the query back when the learner returns from a result.
   * @type {import('./$types').Snapshot<string>}
   */
  export const snapshot = {
    capture: () => query,
    restore: (saved) => (query = saved),
  };
</script>

<GlossaryIndexPage index={data.index} bind:query />
