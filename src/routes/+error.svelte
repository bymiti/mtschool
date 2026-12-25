<script>
  import { resolve } from '$app/paths';
  import { page } from '$app/state';
  import { t } from '#lib/i18n/index.js';
  import { gradeSlug } from '#lib/curriculum/index.js';
  import SiteShell from '#lib/core/site-shell.svelte';
  import { errorPage as copy } from '#lib/core/copy.vi.js';
  import { nearestGrade } from '#lib/core/crumbs.js';
  import { offlinePage } from '#lib/core/progress.js';
  import { button, pageTitle } from '#lib/core/ui.js';

  const site = t().site;
  const missing = $derived(page.status === 404);
  const near = $derived(missing ? nearestGrade(page.url.pathname) : null);
  /** Set for each failed page and then kept, so the retry button stays put when the network returns. */
  let offline = $state(false);
  const title = $derived(missing ? copy.notFound : offline ? offlinePage.title : copy.failed);

  $effect(() => {
    void page.url;
    offline = navigator.onLine === false;
  });
</script>

<svelte:head>
  <title>{title} — {site.title}</title>
  <meta name="robots" content="noindex" />
</svelte:head>

<SiteShell>
  <section class="py-10 text-center">
    <h1 class="mb-4 {pageTitle('chung')}">{title}</h1>
    <p class="mb-8 leading-relaxed text-slate-600">
      {missing ? copy.notFoundBody : offline ? offlinePage.body : copy.failedBody}
    </p>
    <div class="flex flex-wrap justify-center gap-3">
      {#if offline && !missing}
        <button type="button" class={button.primary} onclick={() => location.reload()}
          >{offlinePage.retry}</button
        >
      {/if}
      {#if near}
        <a href={resolve(/** @type {'/'} */ (near.path))} class={button.primary}
          >{copy.toGrade(t().grades[gradeSlug(near.grade)])}</a
        >
      {/if}
      <a href={resolve('/')} class={near || (offline && !missing) ? button.quiet : button.primary}
        >{copy.home}</a
      >
    </div>
  </section>
</SiteShell>
