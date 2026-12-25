<script>
  import ClassPage from '#lib/core/class-page.svelte';

  let { data } = $props();
</script>

<ClassPage grade={data.grade} subjects={data.subjects} extension={data.extension} />
