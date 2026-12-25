import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';
import { svelte } from '@sveltejs/vite-plugin-svelte';

/** @param {string} file */
const stub = (file) => fileURLToPath(new URL(`./src/test-support/${file}`, import.meta.url));

export default defineConfig({
  // The svelte plugin is what lets `*.svelte.js` rune modules be imported by
  // tests; without it the interaction modules are untestable.
  plugins: [svelte()],
  resolve: {
    conditions: ['browser'],
    // SvelteKit provides $app/*; tests run without it. #lib/* resolves through
    // package.json "imports", so it needs no alias.
    alias: {
      '$app/paths': stub('app-paths-stub.js'),
      '$app/state': stub('app-state-stub.js'),
    },
  },
  test: {
    include: ['src/**/*.test.js'],
    // Component tests opt into jsdom with a `@vitest-environment jsdom` docblock.
    environment: 'node',
    setupFiles: ['src/test-support/setup-dom.js'],
    // Page tests step hundreds of frames through jsdom; with every file running in parallel
    // that takes several seconds, past the 5 s default.
    testTimeout: 30_000,
  },
});
