<script>
  import LessonSearchPage from '#lib/core/lesson-search-page.svelte';

  let { data } = $props();
</script>

<LessonSearchPage index={data.index} />
