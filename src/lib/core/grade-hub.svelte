<script>
  import { resolve } from '$app/paths';
  import { t } from '#lib/i18n/index.js';
  import { gradeSlug } from '#lib/curriculum/index.js';
  import SiteShell from './site-shell.svelte';
  import Breadcrumbs from './breadcrumbs.svelte';
  import ChapterCard from './chapter-card.svelte';
  import { crumbs } from './crumbs.js';
  import { glossary, hub as copy } from './copy.vi.js';
  import { bandOf } from './band.js';
  import { subjectName } from './subjects.js';
  import { focusRing, pageTitle } from './ui.js';

  /**
   * One grade of a subject: its chapters grouped by volume (Tập 1, Tập 2, Chuyên
   * đề), in book order. `hasTerms` says whether the glossary has entries for the
   * grade; without them the link to its section would lead nowhere.
   * @type {{ view: import('#lib/curriculum/index.js').GradeView, hasTerms?: boolean }}
   */
  let { view, hasTerms = false } = $props();

  const site = t();
  const { subject, grade, chapters } = $derived(view);
  const label = $derived(site.grades[gradeSlug(grade)]);
  const title = $derived(site.subjectPage.gradeTitle(subjectName(subject), label));
  const volumes = $derived.by(() => {
    const names = [...view.volumes];
    for (const c of chapters) if (!names.includes(c.volume)) names.push(c.volume);
    return names
      .map((name) => ({ name, chapters: chapters.filter((c) => c.volume === name) }))
      .filter((v) => v.chapters.length > 0);
  });
</script>

<svelte:head>
  <title>{title} — {site.site.title}</title>
  <meta name="description" content={`${title}: ${copy.chapters.toLowerCase()}.`} />
</svelte:head>

<SiteShell width="wide" {subject} {grade} spot>
  <Breadcrumbs items={crumbs(subject, { grade })} />
  <h1 class="mb-6 {pageTitle(bandOf(grade))}">{title}</h1>

  <div class="clear-both space-y-10">
    {#each volumes as volume, v (volume.name)}
      <section aria-labelledby="volume-{v}">
        <h2 id="volume-{v}" class="mb-4 text-xl font-bold text-slate-800">{volume.name}</h2>
        <ul class="grid gap-[var(--hub-gap)] sm:grid-cols-2 lg:grid-cols-3">
          {#each volume.chapters as chapter (chapter.path)}
            <li><ChapterCard {chapter} /></li>
          {/each}
        </ul>
      </section>
    {/each}

    {#if hasTerms}
      <p>
        <a
          href="{resolve(/** @type {'/'} */ (`/thuat-ngu/${subject}/`))}#{gradeSlug(grade)}"
          data-sveltekit-reload
          class="inline-flex min-h-11 items-center rounded font-semibold text-indigo-700 underline underline-offset-2 hover:text-indigo-900 {focusRing}"
          >{glossary.forGrade(label)}</a
        >
      </p>
    {/if}
  </div>
</SiteShell>
