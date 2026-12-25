<script>
  import { onMount } from 'svelte';
  import { resolve } from '$app/paths';
  import StatusBadge from './status-badge.svelte';
  import { chapterStatus, showsAuthoringStatus } from './chapter-status.js';
  import { progress, startedCount } from './progress.js';
  import { hub as copy } from './copy.vi.js';
  import { hubCard, stubCard } from './ui.js';

  /**
   * A chapter link with its live lesson count. The badge says `k/n bài`
   * when only some lessons are live and disappears once all are. Chapters with
   * no lesson yet get a dashed border but stay clickable. After mount, the count line of
   * a chapter the viewer has worked on says how many of its lessons have a
   * solved exercise instead.
   * @type {{ chapter: import('#lib/curriculum/index.js').ChapterCardView }}
   */
  let { chapter } = $props();

  const live = $derived(chapter.live);
  const total = $derived(chapter.lessons.length);
  const status = $derived(chapterStatus(live, total));

  // Storage is read only once mounted, so the first render equals the prerendered page.
  let mounted = $state(false);
  onMount(() => {
    mounted = true;
  });
  const started = $derived(
    mounted ? startedCount(chapter.lessons.map((path) => resolve(/** @type {'/'} */ (path)))) : 0,
  );
</script>

<a
  href={resolve(/** @type {'/'} */ (chapter.path))}
  class="flex h-full flex-col gap-2 {live ? hubCard : stubCard}"
>
  <div class="flex items-start justify-between gap-3">
    <span class="text-xs font-semibold uppercase tracking-wide text-slate-500">
      {chapter.label}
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
