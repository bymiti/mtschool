<!-- Synced from bymiti/mtmath by scripts/sync-core.sh. Do not edit it here; change it in mtmath and sync again. -->
<script>
  import LessonSearchPage from '#lib/core/lesson-search-page.svelte';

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

<LessonSearchPage index={data.index} bind:query />
