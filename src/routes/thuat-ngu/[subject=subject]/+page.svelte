<script>
  import GlossaryPage from '#lib/core/glossary-page.svelte';

  let { data } = $props();
</script>

<GlossaryPage subject={data.subject} sections={data.sections} />
