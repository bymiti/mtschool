<script>
  import { resolve } from '$app/paths';
  import { t } from '#lib/i18n/index.js';
  import { chapterPath, gradeSlug } from '#lib/curriculum/index.js';
  import SiteShell from './site-shell.svelte';
  import Breadcrumbs from './breadcrumbs.svelte';
  import StatusBadge from './status-badge.svelte';
  import PrevNext from './prev-next.svelte';
  import RelatedLessons from './related-lessons.svelte';
  import { crumbs } from './crumbs.js';
  import { hub as copy } from './copy.vi.js';
  import { bandOf } from './band.js';
  import { subjectName } from './subjects.js';
  import { card, focusRing, pageTitle } from './ui.js';

  /**
   * Placeholder for a curriculum lesson without content yet: title, kind,
   * "Sắp ra mắt", the planned key ideas and widget, and prev/next. Not indexed.
   * `related` lists the algorithm lessons that already cover its topic.
   * @type {{
   *   subject: string;
   *   grade: import('#lib/curriculum/index.js').LessonView['grade'];
   *   chapter: import('#lib/curriculum/index.js').LessonView['chapter'];
   *   lesson: import('#lib/curriculum/index.js').LessonView['lesson'];
   *   prev: import('#lib/curriculum/index.js').RefView | null;
   *   next: import('#lib/curriculum/index.js').RefView | null;
   *   plan?: import('#lib/curriculum/index.js').LessonPlan | null;
   *   related?: Array<{ title: string, path: string }>;
   * }}
   */
  let { subject, grade, chapter, lesson, prev, next, plan = null, related = [] } = $props();

  const site = t();
  const book = $derived(
    site.subjectPage.gradeTitle(subjectName(subject), site.grades[gradeSlug(grade.grade)]),
  );
  const description = $derived([lesson.title, plan?.ideas.join(', ')].filter(Boolean).join('. '));
  const back = $derived(chapterPath(subject, grade.grade, chapter.slug));
</script>

<svelte:head>
  <title>{lesson.title} · {book} — {site.site.title}</title>
  <meta name="description" content={`${description}.`} />
  <meta name="robots" content="noindex" />
</svelte:head>

<SiteShell {subject} grade={grade.grade}>
  <Breadcrumbs items={crumbs(subject, grade, chapter, lesson)} />

  <article class="space-y-6">
    <header>
      <div class="flex flex-wrap items-center gap-2">
        <span class="text-sm font-semibold uppercase tracking-wide text-slate-500">
          {chapter.label} · {site.kinds[lesson.kind]}
        </span>
        <StatusBadge status="stub" />
      </div>
      <h1 class="mb-3 mt-2 {pageTitle(bandOf(grade.grade))}">{lesson.title}</h1>
      <p class="leading-relaxed text-slate-600">{copy.stubNote}</p>
    </header>

    {#if plan?.ideas.length}
      <section class="{card} p-4 sm:p-5" aria-labelledby="will-have">
        <h2 id="will-have" class="mb-2 text-lg font-bold text-slate-900">{copy.willHave}</h2>
        <ul class="list-disc space-y-1 pl-6 text-slate-800">
          {#each plan.ideas as idea, i (i)}
            <li>{idea}</li>
          {/each}
        </ul>
      </section>
    {/if}

    {#if plan?.preview}
      <section
        class="rounded-[var(--card-radius)] border border-dashed border-indigo-300 bg-indigo-50 p-4 sm:p-5"
        aria-labelledby="preview"
      >
        <h2 id="preview" class="mb-1 text-lg font-bold text-indigo-900">{copy.preview}</h2>
        <p class="text-indigo-950">{plan.preview}</p>
      </section>
    {/if}

    <RelatedLessons lessons={related} />

    <p>
      <a
        href={resolve(/** @type {'/'} */ (back))}
        class="rounded font-semibold text-indigo-600 hover:underline {focusRing}"
        >← {copy.backToChapter}: {chapter.title}</a
      >
    </p>
  </article>

  <PrevNext {prev} {next} />
</SiteShell>
