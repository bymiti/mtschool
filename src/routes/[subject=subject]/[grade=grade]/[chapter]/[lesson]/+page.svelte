<script>
  import { resolve } from '$app/paths';
  import { lessonPath } from '#lib/curriculum/index.js';
  import { saveLastLesson } from '#lib/core/progress.js';
  import LessonPage from '#lib/core/lesson-page.svelte';
  import StubPage from '#lib/core/stub-page.svelte';

  let { data } = $props();

  const path = $derived(
    lessonPath(data.subject, data.grade.grade, data.chapter.slug, data.lesson.slug),
  );

  // Remembered for the "Học tiếp" card on the home page. An effect, not onMount:
  // going to the next lesson keeps this component.
  $effect(() => {
    if (!data.content) return;
    saveLastLesson(resolve('/'), { path, title: data.lesson.title });
  });
</script>

{#if data.content}
  <!-- A new lesson starts afresh: kept components would carry the solved list of
       the previous lesson over and save it under the new one. -->
  {#key path}
    <LessonPage
      content={data.content}
      subject={data.subject}
      grade={data.grade}
      chapter={data.chapter}
      lesson={data.lesson}
      prev={data.prev}
      next={data.next}
      widget={data.widget}
      widgets={data.widgets}
      terms={data.terms}
      related={data.related}
    />
  {/key}
{:else}
  <StubPage
    subject={data.subject}
    grade={data.grade}
    chapter={data.chapter}
    lesson={data.lesson}
    prev={data.prev}
    next={data.next}
    plan={data.plan}
    related={data.related}
  />
{/if}
