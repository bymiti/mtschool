<script>
  import { resolve } from '$app/paths';
  import { t } from '#lib/i18n/index.js';
  import { classPath, subjectPath } from '#lib/curriculum/index.js';
  import SiteShell from '#lib/core/site-shell.svelte';
  import ResumeCard from '#lib/core/resume-card.svelte';
  import GradeLevels from '#lib/core/grade-levels.svelte';
  import SubjectCard from '#lib/core/subject-card.svelte';
  import { glossary, nav } from '#lib/core/copy.vi.js';
  import { SUBJECTS, subjectsOfGrade } from '#lib/core/subjects.js';
  import { hubCard } from '#lib/core/ui.js';

  const copy = t();
  const classes = copy.levels.flatMap(({ from, to }) =>
    Array.from({ length: to - from + 1 }, (_, i) => ({
      grade: from + i,
      path: classPath(from + i),
      note: subjectsOfGrade(from + i)
        .map((s) => s.name)
        .join(', '),
    })),
  );
  const tools = [
    { path: '/tim-bai/', title: nav.search },
    { path: '/thuat-ngu/', title: glossary.title },
  ];
</script>

<svelte:head>
  <title>{copy.site.title} — {copy.site.tagline}</title>
  <meta name="description" content={copy.site.description} />
</svelte:head>

<SiteShell width="wide">
  <header class="py-6 text-center sm:py-10">
    <ResumeCard>
      <div class="decor-spot mx-auto mb-4 size-24" aria-hidden="true"></div>
    </ResumeCard>
    <h1 class="mb-3 text-4xl font-bold text-slate-900 sm:text-5xl">{copy.site.title}</h1>
    <p class="mx-auto max-w-2xl text-lg leading-relaxed text-slate-600">
      {copy.site.description}
    </p>
  </header>

  <section aria-labelledby="grades" class="mb-12">
    <h2 id="grades" class="mb-6 text-2xl font-bold text-slate-900">{copy.home.gradesTitle}</h2>
    <GradeLevels grades={classes} />
  </section>

  <section aria-labelledby="subjects" class="pb-6">
    <h2 id="subjects" class="mb-6 text-2xl font-bold text-slate-900">{copy.home.subjectsTitle}</h2>
    <ul class="grid gap-[var(--hub-gap)] sm:grid-cols-2 lg:grid-cols-3">
      {#each SUBJECTS as s (s.slug)}
        <li>
          <SubjectCard
            subject={s.slug}
            path={subjectPath(s.slug)}
            note={copy.home.gradeRange(s.from, s.to)}
          />
        </li>
      {/each}
    </ul>
  </section>

  <ul class="grid gap-[var(--hub-gap)] pb-6 sm:grid-cols-2 lg:grid-cols-3">
    {#each tools as tool (tool.path)}
      <li>
        <a
          href={resolve(/** @type {'/'} */ (tool.path))}
          class="flex min-h-14 items-center font-bold text-slate-900 {hubCard}">{tool.title}</a
        >
      </li>
    {/each}
  </ul>
</SiteShell>
