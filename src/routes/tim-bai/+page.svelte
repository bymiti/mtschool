<script>
  import LessonSearchPage from '#lib/core/lesson-search-page.svelte';

  let { data } = $props();

  let query = $state('');
  /** @typedef {import('#lib/core/subjects.js').SubjectSlug | ''} Choice */
  /** @type {Choice} */
  let subject = $state('');

  /**
   * Brings the query and the subject back when the learner returns from a result.
   * @type {import('./$types').Snapshot<{ query: string, subject: Choice }>}
   */
  export const snapshot = {
    capture: () => ({ query, subject }),
    restore: (saved) => ({ query, subject } = saved),
  };
</script>

<LessonSearchPage index={data.index} bind:query bind:subject />
