<script>
  import GradeHub from '#lib/core/grade-hub.svelte';

  let { data } = $props();
</script>

<GradeHub view={data.view} hasTerms={data.hasTerms} />
