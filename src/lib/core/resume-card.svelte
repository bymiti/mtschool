<script>
  import { resolve } from '$app/paths';
  import { isLessonPath, loadLastLesson, resume } from './progress.js';
  import { hubCard } from './ui.js';

  /**
   * "Học tiếp": a link to the lesson the viewer opened last. Until storage is
   * read after mount, and when it names no lesson page, `children` shows
   * instead. The card is as tall as the 6rem home illustration it replaces, so
   * the page below does not move.
   * @type {{ children: import('svelte').Snippet }}
   */
  let { children } = $props();

  /** @type {import('./progress.js').LastLesson | null} */
  let last = $state(null);

  $effect(() => {
    const saved = loadLastLesson(resolve('/'));
    last = saved && isLessonPath(saved.path) ? saved : null;
  });
</script>

{#if last}
  <a
    href={resolve(/** @type {'/'} */ (last.path))}
    class="mx-auto mb-4 flex min-h-24 max-w-md items-center justify-center px-4 py-2 {hubCard}"
  >
    <span class="line-clamp-3 font-semibold text-indigo-700">{resume.label(last.title)}</span>
  </a>
{:else}
  {@render children()}
{/if}
