<!-- Synced from bymiti/mtmath by scripts/sync-core.sh. Do not edit it here; change it in mtmath and sync again. -->
<script>
  import { resolve } from '$app/paths';
  import { lessonPath, lessonStatus } from '#lib/curriculum/index.js';
  import { loadLastLesson, resume } from './progress.js';
  import { hubCard } from './ui.js';

  /**
   * "Học tiếp": a link to the lesson the viewer opened last. Until storage is
   * read after mount, and when it names no live lesson, `children` shows
   * instead. The card is as tall as the 6rem home illustration it replaces, so
   * the page below does not move.
   * @type {{ children: import('svelte').Snippet }}
   */
  let { children } = $props();

  /** @type {import('./progress.js').LastLesson | null} */
  let last = $state(null);

  $effect(() => {
    const saved = loadLastLesson(resolve('/'));
    last = saved && isLive(saved.path) ? saved : null;
  });

  /**
   * A lesson may have been renamed since it was stored.
   * @param {string} path
   */
  function isLive(path) {
    const [, grade, chapter, lesson] = path.split('/');
    return (
      path === lessonPath(grade, chapter, lesson) && lessonStatus(grade, chapter, lesson) === 'live'
    );
  }
</script>

{#if last}
  <a
    href={resolve(/** @type {import('$app/types').Path} */ (last.path))}
    class="mx-auto mb-4 flex min-h-24 max-w-md items-center justify-center px-4 py-2 {hubCard}"
  >
    <span class="line-clamp-3 font-semibold text-indigo-700">{resume.label(last.title)}</span>
  </a>
{:else}
  {@render children()}
{/if}
