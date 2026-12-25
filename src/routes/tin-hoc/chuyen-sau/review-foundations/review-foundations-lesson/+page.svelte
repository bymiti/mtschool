<script>
  import LessonLayout from '#lib/dsa/components/lesson-layout.svelte';
  import PracticeBlock from '#lib/dsa/components/practice-block.svelte';
  import { vi as m } from '#lib/dsa/lessons/review-foundations-lesson/copy.vi.js';
</script>

<LessonLayout lesson={m}>
  <PracticeBlock exercises={m.practice} id={m.slug} title={m.practiceTitle} />
</LessonLayout>
