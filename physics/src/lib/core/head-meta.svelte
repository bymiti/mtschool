<!-- Synced from bymiti/mtmath by scripts/sync-core.sh. Do not edit it here; change it in mtmath and sync again. -->
<script>
  import { resolve } from '$app/paths';
  import { page } from '$app/state';
  import { t } from '#lib/i18n/index.js';

  /**
   * The canonical link and the link preview tags that follow from the address,
   * for every page. og:title and og:description repeat each page's own title and
   * description; `openGraphText` in vite.config.js adds them.
   *
   * While prerendering, `page.url` is on the host set by `paths.origin`.
   */
  const site = t().site;

  /** Where an old URL redirects; its page names the canonical link itself. */
  const movedTo = $derived(/** @type {import('$app/types').Path | undefined} */ (page.data.to));
  const url = $derived(new URL(movedTo ? resolve(movedTo) : page.url.pathname, page.url.href).href);
</script>

<svelte:head>
  {#if !movedTo}
    <link rel="canonical" href={url} />
  {/if}
  <meta property="og:url" content={url} />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content={site.title} />
  <meta property="og:locale" content="vi_VN" />
</svelte:head>
