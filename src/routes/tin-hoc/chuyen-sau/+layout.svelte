<script>
  // Fonts of the extension only, so no other page loads them. They go through Vite here,
  // because Tailwind inlines CSS imports without rebasing their font URLs.
  import '@fontsource/inter/400.css';
  import '@fontsource/inter/500.css';
  import '@fontsource/inter/600.css';
  import '@fontsource/inter/700.css';
  import '@fontsource/jetbrains-mono/400.css';
  import { resolve } from '$app/paths';
  import { page } from '$app/state';
  import { nav } from '#lib/core/copy.vi.js';
  import { SUBJECTS, subjectName } from '#lib/core/subjects.js';
  import { subjectPath } from '#lib/curriculum/index.js';
  import { extension, site } from '#lib/i18n/site.vi.js';
  import { t } from '#lib/dsa/i18n/index.js';
  import { levels } from '#lib/dsa/curriculum/index.js';
  import { glossaryPath, hubPath, topicPath } from '#lib/dsa/lessons/paths.js';

  let { children } = $props();
  const copy = t();
  const subject = 'tin-hoc';
  const others = SUBJECTS.filter((s) => s.slug !== subject);

  // One link per level, to its section of the extension's home; 34 topics would not fit a header.
  const sections = levels.map((l) => ({
    level: l.level,
    title: l.title,
    topics: l.chapters.map((c) => resolve(/** @type {'/'} */ (topicPath(c.slug)))),
  }));

  /**
   * A level is "true" while a topic hub or lesson inside it is open; it is never the page itself.
   * @param {string[]} topicHrefs
   */
  function current(topicHrefs) {
    const path = page.url.pathname;
    return topicHrefs.some((href) => path.startsWith(href)) ? 'true' : undefined;
  }

  const siteLink =
    'focus-ring inline-flex min-h-11 items-center rounded px-2 text-sm whitespace-nowrap text-slate-600 hover:text-teal-700';
  const footerLink = 'focus-ring rounded text-teal-700 hover:underline';
</script>

<!-- The extension has no grades: its readers are THPT students and older, so all of it takes the
     focused THPT band. `data-dsa` turns on its own fonts and focus ring (app.css). -->
<div
  data-dsa
  data-subject={subject}
  data-band="thpt"
  class="flex min-h-screen flex-col bg-[var(--page-bg)] font-sans text-slate-900"
>
  <a
    href="#main"
    class="btn-primary sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50"
    >{nav.skip}</a
  >
  <header class="border-b border-slate-200 bg-white">
    <div class="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-2 px-4 pt-2">
      <a
        href={resolve('/')}
        class="focus-ring rounded text-xl font-bold tracking-tight text-teal-700">{site.title}</a
      >
      <nav aria-label={nav.main} class="-mx-2 flex">
        <a href={resolve('/')} class={siteLink}>{nav.home}</a>
        <a href={resolve(/** @type {'/'} */ ('/tim-bai/'))} class={siteLink}>{nav.search}</a>
        <a href={resolve(/** @type {'/'} */ (glossaryPath()))} class={siteLink}>{nav.glossary}</a>
      </nav>
    </div>
    <nav
      aria-label={extension.title}
      class="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 pt-1 pb-3 text-sm font-medium text-slate-600"
    >
      <p class="flex flex-wrap items-center gap-x-1">
        <a
          href={resolve(/** @type {'/'} */ (subjectPath(subject)))}
          class="focus-ring rounded hover:text-teal-700">{subjectName(subject)}</a
        >
        <span aria-hidden="true">›</span>
        <a
          href={resolve(/** @type {'/'} */ (hubPath()))}
          class="focus-ring rounded font-semibold text-teal-700 hover:underline"
          >{extension.title}</a
        >
      </p>
      <ul class="flex flex-wrap gap-x-4 gap-y-2">
        {#each sections as section (section.level)}
          <li>
            <a
              href="{resolve(/** @type {'/'} */ (hubPath()))}#level-{section.level}"
              class="focus-ring rounded hover:text-teal-700 aria-[current]:font-semibold aria-[current]:text-teal-700 aria-[current]:underline aria-[current]:decoration-2 aria-[current]:underline-offset-4"
              aria-current={current(section.topics)}
              ><span class="text-slate-500">{copy.hub.levelLabel(section.level)}:</span>
              {section.title}</a
            >
          </li>
        {/each}
      </ul>
    </nav>
  </header>

  <div class="decor-ribbon" aria-hidden="true"></div>

  <main id="main" tabindex="-1" class="decor-surface flex-1 outline-none">
    <div class="decor-layer" aria-hidden="true"></div>
    {@render children()}
  </main>

  <footer class="border-t border-slate-200 bg-white">
    <div class="mx-auto max-w-5xl px-4 py-6 text-center text-sm text-slate-500">
      <p class="mb-2 flex flex-wrap items-center justify-center">
        {nav.otherSubjects}:
        {#each others as s (s.slug)}
          <a
            href={resolve(/** @type {'/'} */ (subjectPath(s.slug)))}
            class="focus-ring inline-flex min-h-11 items-center rounded px-2 text-teal-700 hover:underline"
            >{s.name}</a
          >
        {/each}
      </p>
      <!-- eslint-disable svelte/no-navigation-without-resolve -- external URLs -->
      © {new Date().getFullYear()} ·
      <a
        href="{site.repo}/blob/main/LICENSE"
        class={footerLink}
        target="_blank"
        rel="noopener noreferrer">Apache-2.0</a
      >
      ·
      <a href={site.repo} class={footerLink} target="_blank" rel="noopener noreferrer"
        >{nav.source}</a
      >
      <p class="mt-1">
        Made by <a
          href="https://miti99.com"
          class={footerLink}
          target="_blank"
          rel="noopener noreferrer">miti99</a
        > with ❤️
      </p>
      <!-- eslint-enable svelte/no-navigation-without-resolve -->
    </div>
  </footer>
</div>
