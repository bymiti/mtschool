import adapter from '@sveltejs/adapter-static';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import { sveltekit } from '@sveltejs/kit/vite';
import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';

// The site serves from /<package name> unless SITE_BASE says otherwise.
const { name } = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'));
const base = process.env.SITE_BASE ?? `/${name}`;

/**
 * Drops the authoring notes from the algorithm extension's curriculum in browser
 * code, where no page shows them; they would more than double its chunk. The
 * textbook curricula never reach the browser (`curriculum/index.server.js`).
 * @returns {import('vite').Plugin}
 */
function slimCurriculum() {
  return {
    name: 'slim-curriculum',
    enforce: 'pre',
    applyToEnvironment: (environment) => environment.name === 'client',
    transform: {
      filter: { id: /\/src\/lib\/dsa\/curriculum\/dsa\.json$/ },
      handler: (code) => ({
        code: JSON.stringify(JSON.parse(code), (key, value) =>
          key === 'keyIdeas' || key === 'interactiveIdea' ? undefined : value,
        ),
        map: null,
      }),
    },
  };
}

/**
 * Repeats a page's own `<title>` and meta description as og:title and
 * og:description, so a link preview can never differ from the page and no page
 * lists them twice. A page without a description falls back to its title. The
 * tags that depend only on the address are in `core/head-meta.svelte`.
 * @returns {import('svelte/compiler').PreprocessorGroup}
 */
function openGraphText() {
  return {
    name: 'open-graph-text',
    markup({ content, filename }) {
      const head = /<svelte:head>([\s\S]*?)<\/svelte:head>/.exec(content);
      const title = head && /<title>([\s\S]*?)<\/title>/.exec(head[1]);
      if (!head || !title) return;
      const description = /<meta\s+name="description"\s+content=([\s\S]*?)\s*\/>/.exec(head[1]);
      if (!description && head[1].includes('name="description"')) {
        throw new Error(`${filename}: write the meta tag as <meta name="description" content=… />`);
      }
      const titleValue = `"${title[1].trim()}"`;
      // On the closing tag's line, so line numbers in errors stay right.
      const tags =
        `<meta property="og:title" content=${titleValue} />` +
        `<meta property="og:description" content=${description?.[1] ?? titleValue} />`;
      const end = head.index + head[0].length - '</svelte:head>'.length;
      return { code: content.slice(0, end) + tags + content.slice(end) };
    },
  };
}

export default defineConfig({
  plugins: [
    slimCurriculum(),
    sveltekit({
      preprocess: [vitePreprocess(), openGraphText()],
      compilerOptions: {
        // The components use {@const} and use: actions throughout. Svelte 5 deprecates
        // both but keeps them working; every other warning fails `npm run check`.
        warningFilter: ({ code }) => !['const_tag_deprecated', 'action_deprecated'].includes(code),
      },
      adapter: adapter(),
      // origin is the live host that url.origin reports while prerendering, so the
      // sitemap and canonical links name absolute URLs; SITE_ORIGIN overrides it like SITE_BASE does base.
      paths: { base, origin: process.env.SITE_ORIGIN ?? 'https://bymiti.github.io' },
      // Hash mode puts a CSP meta tag with script hashes on every prerendered page.
      // Inline styles stay allowed because Svelte writes style attributes at runtime
      // and KaTeX markup carries inline styles.
      csp: {
        mode: 'hash',
        directives: {
          'default-src': ['self'],
          // The hosts besides 'self' serve the about-me bubble in app.html: its script, profile and avatar.
          'script-src': ['self', 'https://cdn.jsdelivr.net/npm/@tiennm99/aboutme@1'],
          'connect-src': ['self', 'https://aboutme.tiennm99.workers.dev'],
          'style-src': ['self', 'unsafe-inline'],
          'img-src': ['self', 'data:', 'https://avatars.githubusercontent.com'],
          'font-src': ['self'],
          'object-src': ['none'],
          'base-uri': ['self'],
          'form-action': ['self'],
        },
      },
    }),
  ],
  build: {
    // Keep fonts as files so `font-src 'self'` holds; Vite would otherwise inline
    // the smallest KaTeX font as a data: URL that the CSP blocks.
    assetsInlineLimit: (file) => (/\.(woff2?|ttf|otf)$/.test(file) ? false : undefined),
  },
});
