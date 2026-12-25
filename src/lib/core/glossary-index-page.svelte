<script>
  import { resolve } from '$app/paths';
  import { t } from '#lib/i18n/index.js';
  import SiteShell from './site-shell.svelte';
  import { glossary as copy } from './copy.vi.js';
  import { searchFold } from './fold.js';
  import { glossaryPath, indexRows, searchTerms, showsEnglish } from './glossary-search.js';
  import { SUBJECTS, subjectName } from './subjects.js';
  import { hubCard, pageTitle, textInput } from './ui.js';

  /**
   * The "Thuật ngữ" page of the whole site: a search over the terms of every
   * subject, then one card per subject. A result names its subject and grade,
   * since a term may repeat, and opens the entry with its definition. The route
   * binds `query` to bring it back when the learner returns from a result.
   * Results load natively: a client-side navigation never sets `:target`, which
   * highlights the entry.
   * @type {{ index: import('./glossary-search.js').IndexSection[], query?: string }}
   */
  let { index, query = $bindable('') } = $props();

  /** Most results shown at once; the status line says when there are more. */
  const LIMIT = 50;

  const site = t();
  const rows = $derived(indexRows(index));
  const results = $derived(searchTerms(rows, query));
  const status = $derived.by(() => {
    if (!searchFold(query)) return '';
    if (!results.length) return copy.none;
    const found = copy.found(results.length);
    return results.length > LIMIT ? `${found}, đang hiện ${LIMIT} thuật ngữ đầu.` : found;
  });

  /** @param {string} subject */
  const count = (subject) =>
    index.reduce((n, s) => n + (s.subject === subject ? s.terms.length : 0), 0);
</script>

<svelte:head>
  <title>{copy.title} — {site.site.title}</title>
  <meta name="description" content={copy.lead} />
</svelte:head>

<SiteShell width="wide" spot>
  <h1 class="mb-3 {pageTitle('chung')}">{copy.title}</h1>
  <p class="mb-6 text-lg leading-relaxed text-slate-600">{copy.lead}</p>

  <label for="glossary-search" class="mb-1 block font-semibold text-slate-800">{copy.search}</label>
  <input
    id="glossary-search"
    type="search"
    autocomplete="off"
    spellcheck="false"
    bind:value={query}
    class="{textInput} max-w-md"
  />
  <p role="status" aria-live="polite" class="mb-4 mt-2 min-h-6 text-sm text-slate-600">{status}</p>

  {#if results.length}
    <ul class="clear-both mb-8 grid gap-[var(--hub-gap)] sm:grid-cols-2">
      {#each results.slice(0, LIMIT) as r (r.path)}
        <li>
          <a
            href={resolve(/** @type {'/'} */ (r.path))}
            data-sveltekit-reload
            class="flex h-full min-h-11 flex-col gap-1 {hubCard}"
          >
            <span class="font-bold leading-snug text-slate-900">
              <span lang={r.english ? 'en' : undefined}>{r.term}</span>
              {#if showsEnglish(r)}
                <span class="font-normal text-slate-600" lang={r.english ? undefined : 'en'}
                  >({r.en})</span
                >
              {/if}
            </span>
            <span class="text-sm text-slate-600"
              ><span class="font-semibold text-indigo-700">{subjectName(r.subject)}</span> · {r.label}</span
            >
          </a>
        </li>
      {/each}
    </ul>
  {/if}

  <section aria-labelledby="glossary-subjects" class="clear-both">
    <h2 id="glossary-subjects" class="mb-3 text-2xl font-bold text-slate-900">{copy.subjects}</h2>
    <ul class="grid gap-[var(--hub-gap)] sm:grid-cols-2 lg:grid-cols-3">
      {#each SUBJECTS as s (s.slug)}
        <li>
          <a
            href={resolve(/** @type {'/'} */ (glossaryPath(s.slug)))}
            class="flex h-full min-h-11 flex-col gap-1 {hubCard}"
          >
            <span class="font-bold text-slate-900">{s.name}</span>
            <span class="text-sm text-slate-600">{copy.count(count(s.slug))}</span>
          </a>
        </li>
      {/each}
    </ul>
  </section>
</SiteShell>
