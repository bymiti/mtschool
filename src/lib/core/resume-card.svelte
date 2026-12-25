<script>
  import { resolve } from '$app/paths';
  import { t } from '#lib/i18n/index.js';
  import { lessonPlace, loadLastLesson, resume } from './progress.js';
  import { subjectName } from './subjects.js';
  import { hubCard } from './ui.js';

  /**
   * "Học tiếp": a link to the lesson the viewer opened last, with its subject and
   * grade, since lesson titles repeat across books. Until storage is
   * read after mount, and when it names no lesson page, `children` shows
   * instead. The card is as tall as the 6rem home illustration it replaces, so
   * the page below does not move.
   * @type {{ children: import('svelte').Snippet }}
   */
  let { children } = $props();

  const site = t();

  /** @type {(import('./progress.js').LastLesson & { book: string }) | null} */
  let last = $state(null);

  $effect(() => {
    const saved = loadLastLesson(resolve('/'));
    const place = saved && lessonPlace(saved.path);
    last = place && {
      ...saved,
      book: site.subjectPage.gradeTitle(subjectName(place.subject), site.grades[place.grade]),
    };
  });
</script>

{#if last}
  <a
    href={resolve(/** @type {'/'} */ (last.path))}
    class="mx-auto mb-4 flex min-h-24 max-w-md flex-col items-center justify-center px-4 py-2 {hubCard}"
  >
    <span class="line-clamp-2 font-semibold text-indigo-700">{resume.label(last.title)}</span>
    <span class="text-sm text-slate-600">{last.book}</span>
  </a>
{:else}
  {@render children()}
{/if}
