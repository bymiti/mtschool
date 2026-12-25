<script>
  import { resolve } from '$app/paths';
  import { t } from '#lib/i18n/index.js';
  import { classPath, gradePath, gradeSlug } from '#lib/curriculum/index.js';
  import SiteShell from './site-shell.svelte';
  import Breadcrumbs from './breadcrumbs.svelte';
  import SubjectCard from './subject-card.svelte';
  import { nav } from './copy.vi.js';
  import { bandOf } from './band.js';
  import { subjectName } from './subjects.js';
  import { focusRing, pageTitle } from './ui.js';

  /**
   * One class: every subject taught in it. `extension` is the path of the
   * algorithm lessons, linked under the Tin học card.
   * @type {{
   *   grade: number;
   *   subjects: import('./grade-summary.js').GradeSummary[];
   *   extension?: string | null;
   * }}
   */
  let { grade, subjects, extension = null } = $props();

  const site = t();
  const label = $derived(site.grades[gradeSlug(grade)]);
  const description = $derived(
    site.classPage.description(
      label,
      subjects.map((s) => subjectName(s.subject)),
    ),
  );
</script>

<svelte:head>
  <title>{site.classPage.title(label)} — {site.site.title}</title>
  <meta name="description" content={description} />
</svelte:head>

<SiteShell width="wide" {grade} spot>
  <Breadcrumbs
    items={[
      { label: nav.home, href: '/' },
      { label, href: classPath(grade) },
    ]}
  />
  <header class="mb-8">
    <h1 class="mb-2 {pageTitle(bandOf(grade))}">{label}</h1>
    <p class="text-lg text-slate-600">{description}</p>
  </header>

  <h2 class="mb-4 clear-both text-xl font-bold text-slate-800">{site.home.subjectsTitle}</h2>
  <ul class="grid gap-[var(--hub-gap)] sm:grid-cols-2 lg:grid-cols-3">
    {#each subjects as s (s.subject)}
      <li>
        <SubjectCard
          subject={s.subject}
          path={gradePath(s.subject, grade)}
          note={site.home.gradeSummary(s.chapters, s.lessons)}
          live={s.live}
          total={s.lessons}
        />
        {#if extension && s.subject === 'tin-hoc'}
          <a
            href={resolve(/** @type {'/'} */ (extension))}
            class="inline-flex min-h-11 items-center rounded px-1 font-semibold text-indigo-700 underline underline-offset-2 hover:text-indigo-900 {focusRing}"
            >{site.extension.title}</a
          >
        {/if}
      </li>
    {/each}
  </ul>
</SiteShell>
