<script>
  import { onMount } from 'svelte';
  import { resolve } from '$app/paths';
  import { t } from '#lib/i18n/index.js';
  import { chapterName, gradeSlug } from '#lib/curriculum/index.js';
  import SiteShell from './site-shell.svelte';
  import Breadcrumbs from './breadcrumbs.svelte';
  import StatusBadge from './status-badge.svelte';
  import { showsAuthoringStatus } from './chapter-status.js';
  import { lessonMark, progress as progressCopy, solvedCounts } from './progress.js';
  import { crumbs } from './crumbs.js';
  import { hub as copy, practice } from './copy.vi.js';
  import { bandOf } from './band.js';
  import { subjectName } from './subjects.js';
  import { hubCard, pageTitle, stubCard } from './ui.js';

  /**
   * A chapter's lessons with their kind and live / "Sắp ra mắt" status. Stub
   * lessons get a dashed border but stay clickable, so navigation is complete.
   * `practiceCounts` is the number of exercises per lesson slug; with it, each
   * lesson the viewer has worked on shows "k/n" or "Xong". That is read from
   * storage after mount, so the first render equals the prerendered page.
   * @type {{
   *   chapter: import('#lib/curriculum/index.js').ChapterView;
   *   practiceCounts?: Record<string, number>;
   * }}
   */
  let { chapter, practiceCounts = {} } = $props();

  const site = t();
  const { subject, grade, lessons } = $derived(chapter);
  const live = $derived(lessons.filter((l) => l.live).length);
  const band = $derived(bandOf(grade));
  const book = $derived(
    site.subjectPage.gradeTitle(subjectName(subject), site.grades[gradeSlug(grade)]),
  );

  let mounted = $state(false);
  onMount(() => {
    mounted = true;
  });
  /** Solved exercises per lesson path. */
  const solved = $derived(
    mounted
      ? solvedCounts(
          lessons.map((l) => ({ path: storageKey(l.path), count: practiceCounts[l.slug] ?? 0 })),
        )
      : {},
  );

  /** @param {string} path */
  function storageKey(path) {
    return resolve(/** @type {'/'} */ (path));
  }
</script>

<svelte:head>
  <title>{chapterName(chapter)} · {book} — {site.site.title}</title>
  <meta
    name="description"
    content={`${book}, ${chapter.label}: ${chapter.title}. ${copy.lessonCount(live, lessons.length)}.`}
  />
</svelte:head>

<SiteShell {subject} {grade} spot={band !== 'thpt'}>
  <Breadcrumbs items={crumbs(subject, { grade }, chapter)} />
  <header class="mb-6">
    <p class="text-sm font-semibold uppercase tracking-wide text-slate-500">
      {book} · {chapter.label}
    </p>
    <h1 class="mb-2 mt-1 {pageTitle(band)}">{chapter.title}</h1>
    <p class="text-slate-600">{copy.lessonCount(live, lessons.length)}</p>
  </header>

  <h2 class="sr-only">{copy.lessons}</h2>
  <ol class="clear-both flex flex-col gap-[var(--hub-gap)]">
    {#each lessons as l (l.slug)}
      {@const count = practiceCounts[l.slug] ?? 0}
      {@const done = solved[storageKey(l.path)] ?? 0}
      {@const mark = lessonMark(done, count)}
      <li>
        <a
          href={resolve(/** @type {'/'} */ (l.path))}
          class="flex min-h-12 flex-col gap-1 sm:flex-row sm:items-center sm:justify-between {l.live
            ? hubCard
            : stubCard}"
        >
          <span>
            <span class="block font-semibold text-slate-900">{l.title}</span>
            <span class="flex min-h-6 items-center gap-2">
              <span class="text-sm text-slate-500">{site.kinds[l.kind]}</span>
              {#if mark}
                <span
                  class="whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-semibold {mark ===
                  'done'
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                    : 'border-sky-200 bg-sky-50 text-sky-700'}"
                >
                  <span aria-hidden="true"
                    >{mark === 'done' ? progressCopy.done : `${done}/${count}`}</span
                  >
                  <span class="sr-only">{practice.progress(done, count)}</span>
                </span>
              {/if}
            </span>
          </span>
          {#if showsAuthoringStatus(live, lessons.length)}
            <StatusBadge status={l.live ? 'live' : 'stub'} />
          {/if}
        </a>
      </li>
    {/each}
  </ol>
</SiteShell>
