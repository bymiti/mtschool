<script>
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

  const url = $derived(new URL(page.url.pathname, page.url.href).href);
</script>

<svelte:head>
  <link rel="canonical" href={url} />
  <meta property="og:url" content={url} />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content={site.title} />
  <meta property="og:locale" content="vi_VN" />
</svelte:head>
