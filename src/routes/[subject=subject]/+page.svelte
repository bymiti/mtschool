<script>
  import SubjectHub from '#lib/core/subject-hub.svelte';

  let { data } = $props();
</script>

<SubjectHub
  subject={data.subject}
  grades={data.grades}
  strands={data.strands}
  extension={data.extension}
/>
