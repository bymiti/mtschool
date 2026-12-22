<!-- Synced from bymiti/mtmath by scripts/sync-core.sh. Do not edit it here; change it in mtmath and sync again. -->
<script>
  import { onMount } from 'svelte';
  import { resolve } from '$app/paths';
  import { t } from '#lib/i18n/index.js';
  import { gradeSlug, lessonPath, lessonStatus } from '#lib/curriculum/index.js';
  import StatusBadge from './status-badge.svelte';
  import { chapterStatus, showsAuthoringStatus } from './chapter-status.js';
  import { progress, startedCount } from './progress.js';
  import { hub as copy } from './copy.vi.js';
  import { hubCard } from './ui.js';

  /**
   * A chapter link with its live lesson count. The badge says `k/n bài`
   * when only some lessons are live and disappears once all are. Chapters with
   * no lesson yet are dimmed but stay clickable. After mount, the count line of
   * a chapter the viewer has worked on says how many of its lessons have a
   * solved exercise instead.
   * @type {{
   *   grade: import('#lib/curriculum/index.js').Grade;
   *   chapter: import('#lib/curriculum/index.js').Chapter;
   *   showGrade?: boolean;
   * }}
   */
  let { grade, chapter, showGrade = false } = $props();

  const site = t();
  const live = $derived(
    chapter.lessons.filter((l) => lessonStatus(grade.grade, chapter.slug, l.slug) === 'live')
      .length,
  );
  const total = $derived(chapter.lessons.length);
  const status = $derived(chapterStatus(live, total));
  const path = $derived(`/${gradeSlug(grade.grade)}/${chapter.slug}/`);

  // Storage is read only once mounted, so the first render equals the prerendered page.
  let mounted = $state(false);
  onMount(() => {
    mounted = true;
  });
  const started = $derived(
    mounted
      ? startedCount(
          chapter.lessons.map((l) =>
            resolve(
              /** @type {import('$app/types').Path} */ (
                lessonPath(grade.grade, chapter.slug, l.slug)
              ),
            ),
          ),
        )
      : 0,
  );
</script>

<a
  href={resolve(/** @type {import('$app/types').Path} */ (path))}
  class="flex h-full flex-col gap-2 {hubCard} {live ? '' : 'opacity-75'}"
>
  <div class="flex items-start justify-between gap-3">
    <span class="text-xs font-semibold uppercase tracking-wide text-slate-500">
      {#if showGrade}{site.grades[gradeSlug(grade.grade)]} ·
      {/if}{chapter.label}
    </span>
    {#if showsAuthoringStatus(live, total)}
      <StatusBadge {status} {live} {total} />
    {/if}
  </div>
  <h3 class="font-bold leading-snug text-slate-900">{chapter.title}</h3>
  <p class="mt-auto text-sm text-slate-500">
    {started > 0 ? progress.lessons(started, total) : copy.lessonCount(live, total)}
  </p>
</a>
