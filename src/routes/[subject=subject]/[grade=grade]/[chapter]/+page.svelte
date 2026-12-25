<script>
  import ChapterHub from '#lib/core/chapter-hub.svelte';

  let { data } = $props();
</script>

<ChapterHub chapter={data.chapter} practiceCounts={data.practiceCounts} />
