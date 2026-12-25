<script>
  import { t } from '#lib/i18n/index.js';
  import { gradeSlug, strandPath } from '#lib/curriculum/index.js';
  import SiteShell from './site-shell.svelte';
  import Breadcrumbs from './breadcrumbs.svelte';
  import ChapterCard from './chapter-card.svelte';
  import { crumbs } from './crumbs.js';
  import { bandOf } from './band.js';
  import { subjectName } from './subjects.js';
  import { pageTitle } from './ui.js';

  /**
   * Every chapter of one strand of a subject (Số học, Đại số, ...) across grades.
   * @type {{ strand: import('#lib/curriculum/index.js').StrandView }}
   */
  let { strand } = $props();

  const site = t();
  const info = $derived(
    site.strands[strand.subject]?.[strand.slug] ?? { title: strand.slug, blurb: '' },
  );
  const byGrade = $derived.by(() => {
    /** @type {Array<{ n: number, chapters: typeof strand.chapters }>} */
    const groups = [];
    for (const chapter of strand.chapters) {
      const group = groups.find((g) => g.n === chapter.grade);
      if (group) group.chapters.push(chapter);
      else groups.push({ n: chapter.grade, chapters: [chapter] });
    }
    return groups;
  });
</script>

<svelte:head>
  <title>{info.title} · {subjectName(strand.subject)} — {site.site.title}</title>
  <meta name="description" content={info.blurb || info.title} />
</svelte:head>

<SiteShell width="wide" subject={strand.subject} spot>
  <Breadcrumbs
    items={[
      ...crumbs(strand.subject),
      { label: info.title, href: strandPath(strand.subject, strand.slug) },
    ]}
  />
  <header class="mb-8">
    <h1 class="mb-2 {pageTitle('chung')}">{info.title}</h1>
    {#if info.blurb}<p class="text-lg text-slate-600">{info.blurb}</p>{/if}
  </header>

  <div class="clear-both space-y-10">
    {#each byGrade as group (group.n)}
      <section aria-labelledby="grade-{group.n}" data-band={bandOf(group.n)}>
        <h2 id="grade-{group.n}" class="mb-4 text-xl font-bold text-slate-800">
          {site.grades[gradeSlug(group.n)]}
        </h2>
        <ul class="grid gap-[var(--hub-gap)] sm:grid-cols-2 lg:grid-cols-3">
          {#each group.chapters as chapter (chapter.path)}
            <li><ChapterCard {chapter} /></li>
          {/each}
        </ul>
      </section>
    {/each}
  </div>
</SiteShell>
