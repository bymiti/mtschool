<script>
  import { resolve } from '$app/paths';
  import { t } from '#lib/i18n/index.js';
  import { gradePath, strandPath } from '#lib/curriculum/index.js';
  import SiteShell from './site-shell.svelte';
  import Breadcrumbs from './breadcrumbs.svelte';
  import GradeLevels from './grade-levels.svelte';
  import { crumbs } from './crumbs.js';
  import { glossary } from './copy.vi.js';
  import { subjectName } from './subjects.js';
  import { hubCard, pageTitle } from './ui.js';

  /**
   * One subject: its grades by school level, the algorithm extension if it has
   * one, its strands and its glossary. `strands` holds slugs in curriculum order.
   * @type {{
   *   subject: string;
   *   grades: import('./grade-summary.js').GradeSummary[];
   *   strands: string[];
   *   extension?: string | null;
   * }}
   */
  let { subject, grades, strands, extension = null } = $props();

  const site = t();
  const name = $derived(subjectName(subject));
  const from = $derived(grades[0].grade);
  const to = $derived(grades[grades.length - 1].grade);
  const title = $derived(site.subjectPage.title(name, from, to));
  const description = $derived(site.subjectPage.description(name, from, to));
  const gradeCards = $derived(
    grades.map((g) => ({
      grade: g.grade,
      path: gradePath(subject, g.grade),
      note: site.home.gradeSummary(g.chapters, g.lessons),
      live: g.live,
      total: g.lessons,
    })),
  );
  const strandCards = $derived(
    strands.map((slug) => ({
      path: strandPath(subject, slug),
      ...(site.strands[subject]?.[slug] ?? { title: slug, blurb: '' }),
    })),
  );

  const cardClass = `flex h-full min-h-12 flex-col gap-1 ${hubCard}`;
  const heading = 'mb-6 text-2xl font-bold text-slate-900';
</script>

{#snippet linkCard(
  /** @type {string} */ path,
  /** @type {string} */ label,
  /** @type {string} */ blurb,
)}
  <a href={resolve(/** @type {'/'} */ (path))} class={cardClass}>
    <span class="font-bold text-slate-900">{label}</span>
    {#if blurb}<span class="text-sm text-slate-500">{blurb}</span>{/if}
  </a>
{/snippet}

<svelte:head>
  <title>{title} — {site.site.title}</title>
  <meta name="description" content={description} />
</svelte:head>

<SiteShell width="wide" {subject} spot>
  <Breadcrumbs items={crumbs(subject)} />
  <header class="mb-8">
    <h1 class="mb-2 {pageTitle('chung')}">{title}</h1>
    <p class="text-lg text-slate-600">{description}</p>
  </header>

  <section aria-labelledby="grades" class="clear-both mb-12">
    <h2 id="grades" class={heading}>{site.home.gradesTitle}</h2>
    <GradeLevels grades={gradeCards} />
    {#if extension}
      <div class="mt-8 sm:max-w-sm">
        {@render linkCard(extension, site.extension.title, site.extension.blurb)}
      </div>
    {/if}
  </section>

  <section aria-labelledby="strands" class="pb-6">
    <h2 id="strands" class={heading}>{site.home.strandsTitle}</h2>
    <ul class="grid gap-[var(--hub-gap)] sm:grid-cols-2 lg:grid-cols-3">
      {#each strandCards as s (s.path)}
        <li>{@render linkCard(s.path, s.title, s.blurb)}</li>
      {/each}
    </ul>
  </section>

  <section aria-labelledby="glossary" class="pb-6">
    <h2 id="glossary" class="sr-only">{glossary.title}</h2>
    <div class="sm:max-w-sm">
      {@render linkCard(`/thuat-ngu/${subject}/`, glossary.ofSubject(name), glossary.lead)}
    </div>
  </section>
</SiteShell>
