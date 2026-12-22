<!-- Synced from bymiti/mtmath by scripts/sync-core.sh. Do not edit it here; change it in mtmath and sync again. -->
<script>
  import { resolve } from '$app/paths';
  import { t } from '#lib/i18n/index.js';
  import { bandOf } from './band.js';
  import { nav } from './copy.vi.js';
  import { sisterHref, sisterSites } from './sister-sites.js';
  import { focusRing } from './ui.js';

  /**
   * Header, decoration ribbon, main area and footer shared by every page. The
   * root carries the page's age band (`band.js`), so tokens and decoration
   * follow the grade. `spot` floats the hub illustration beside the header
   * block from `sm` up; a hub clears it before its card list.
   * @type {{
   *   children: import('svelte').Snippet;
   *   width?: 'narrow' | 'wide';
   *   grade?: number;
   *   spot?: boolean;
   * }}
   */
  let { children, width = 'narrow', grade, spot = false } = $props();

  const site = t().site;
  const sisters = sisterSites(site.title);
  const inner = $derived(width === 'wide' ? 'max-w-5xl' : 'max-w-3xl');
  const band = $derived(bandOf(grade));

  const navLink = `inline-flex min-h-11 items-center whitespace-nowrap rounded px-2 text-sm text-slate-600 hover:underline ${focusRing}`;
</script>

<div data-band={band} class="contents">
  <a
    href="#main"
    class="sr-only rounded bg-white px-3 py-2 text-indigo-700 focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-10 {focusRing}"
    >{nav.skip}</a
  >

  <header class="border-b border-slate-200 bg-white">
    <div class="mx-auto flex {inner} flex-wrap items-center justify-between gap-x-2 px-4 py-2">
      <a
        href={resolve('/')}
        class="rounded text-xl font-bold tracking-tight text-indigo-600 {focusRing}">{site.title}</a
      >
      <nav aria-label={nav.main} class="-mx-2 flex">
        <a href={resolve('/')} class={navLink}>{nav.home}</a>
        <a href={resolve(/** @type {import('$app/types').Path} */ ('/tim-bai/'))} class={navLink}
          >Tìm bài</a
        >
        <a href={resolve(/** @type {import('$app/types').Path} */ ('/thuat-ngu/'))} class={navLink}
          >{nav.glossary}</a
        >
      </nav>
    </div>
  </header>

  <div class="decor-ribbon" aria-hidden="true"></div>

  <main id="main" class="decor-surface flex min-h-screen flex-col">
    <div class="decor-layer" aria-hidden="true"></div>
    <div class="decor-column mx-auto w-full flex-1 {inner} px-4 py-6 sm:py-8">
      {#if spot}
        <div
          class="decor-spot float-right mb-2 ml-4 hidden size-[120px] sm:block"
          aria-hidden="true"
        ></div>
      {/if}
      {@render children()}
    </div>
  </main>

  <footer class="border-t border-slate-200 bg-white">
    <div class="mx-auto {inner} px-4 py-6 text-center text-sm text-slate-500">
      <!-- eslint-disable svelte/no-navigation-without-resolve -- sister sites and external URLs -->
      <p class="mb-2 flex flex-wrap items-center justify-center">
        Các môn khác:
        {#each sisters as s (s.site)}
          <a
            href={sisterHref(s.site)}
            rel="external"
            class="inline-flex min-h-11 items-center rounded px-2 text-indigo-600 hover:underline {focusRing}"
            >{s.subject}</a
          >
        {/each}
      </p>
      © {new Date().getFullYear()} ·
      <a
        href={site.repo}
        class="rounded text-indigo-600 hover:underline {focusRing}"
        target="_blank"
        rel="noopener noreferrer">{nav.source}</a
      >
      <p class="mt-1">
        Made by <a
          href="https://miti99.com"
          class="rounded text-indigo-600 hover:underline {focusRing}"
          target="_blank"
          rel="noopener noreferrer">miti99</a
        > with ❤️
      </p>
      <!-- eslint-enable svelte/no-navigation-without-resolve -->
    </div>
  </footer>
</div>
