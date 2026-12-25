<script>
  import { resolve } from '$app/paths';
  import { t } from '#lib/i18n/index.js';
  import { subjectFilter } from './copy.vi.js';
  import SiteShell from './site-shell.svelte';
  import StatusBadge from './status-badge.svelte';
  import { exampleQuery, isOpenQuery, lessonRows, searchLessons } from './lesson-search.js';
  import { SUBJECTS, subjectName } from './subjects.js';
  import { hubCard, pageTitle, textInput } from './ui.js';

  /**
   * The "Tìm bài" page: a field that filters every lesson of the site by title,
   * chapter, lesson number and grade, and a list that narrows it to one subject.
   * Lesson numbers repeat across subjects and grades, so each result names both,
   * and a lesson that is not written yet says so.
   * An empty field shows a hint instead of the list. The route binds `query` and
   * `subject` to bring them back when the learner returns from a result.
   * @type {{
   *   index: import('./lesson-search.js').IndexSubject[];
   *   query?: string;
   *   subject?: import('./subjects.js').SubjectSlug | '';
   * }}
   */
  let { index, query = $bindable(''), subject = $bindable('') } = $props();

  /** Most results shown at once; the status line says when there are more. */
  const LIMIT = 50;

  const copy = {
    title: 'Tìm bài',
    lead: 'Tìm bài học của tất cả các môn theo tên bài, tên chương hoặc số bài.',
    field: 'Tên bài hoặc số bài',
    /** @param {string | null} example */
    hint: (example) =>
      `Em gõ tên bài hoặc số bài kèm lớp${example ? `, ví dụ "${example}"` : ''}. Không cần gõ dấu.`,
    none: 'Không tìm thấy bài nào. Em thử gõ ít chữ hơn hoặc kiểm tra lại số bài, lớp và môn.',
    /** @param {number} n */
    found: (n) =>
      n > LIMIT
        ? `Tìm thấy ${n} bài, đang hiện ${LIMIT} bài đầu. Em gõ thêm tên bài, lớp hoặc chọn môn để thu hẹp.`
        : `Tìm thấy ${n} bài`,
  };

  const site = t();
  const rows = $derived(lessonRows(index));
  const results = $derived(searchLessons(rows, query, subject || null));
  const status = $derived.by(() => {
    if (isOpenQuery(query)) return copy.hint(exampleQuery(rows, subject || undefined));
    return results.length ? copy.found(results.length) : copy.none;
  });

  /**
   * Where a result sits in its subject: "Lớp 6", or the algorithm lessons' own title.
   * @param {import('./lesson-search.js').Row} r
   */
  const place = (r) => (r.grade === null ? site.extension.title : site.grades[`lop-${r.grade}`]);
</script>

<svelte:head>
  <title>{copy.title} — {site.site.title}</title>
  <meta name="description" content={copy.lead} />
</svelte:head>

<SiteShell>
  <h1 class="mb-3 {pageTitle('chung')}">{copy.title}</h1>
  <p class="mb-6 text-lg leading-relaxed text-slate-600">{copy.lead}</p>

  <label for="lesson-search" class="mb-1 block font-semibold text-slate-800">{copy.field}</label>
  <input
    id="lesson-search"
    type="search"
    autocomplete="off"
    spellcheck="false"
    bind:value={query}
    class={textInput}
  />
  <label for="lesson-subject" class="mb-1 mt-4 block font-semibold text-slate-800"
    >{subjectFilter.label}</label
  >
  <select id="lesson-subject" bind:value={subject} class={textInput}>
    <option value="">{subjectFilter.all}</option>
    {#each SUBJECTS as s (s.slug)}
      <option value={s.slug}>{s.name}</option>
    {/each}
  </select>
  <p role="status" aria-live="polite" class="mb-4 mt-2 min-h-6 text-slate-600">{status}</p>

  {#if results.length}
    <ul class="grid gap-[var(--hub-gap)]">
      {#each results.slice(0, LIMIT) as r (r.path)}
        <li>
          <a
            href={resolve(/** @type {'/'} */ (r.path))}
            class="flex min-h-11 flex-col gap-1 {hubCard}"
          >
            <span class="font-bold leading-snug text-slate-900">{r.title}</span>
            <span class="text-sm text-slate-600"
              ><span class="font-semibold text-indigo-700"
                >{subjectName(r.subject)} · {place(r)}</span
              >
              · {r.chapter}</span
            >
            {#if !r.live}<StatusBadge status="stub" />{/if}
          </a>
        </li>
      {/each}
    </ul>
  {/if}
</SiteShell>
