# Runbook — mtschool

## Deployment

Production deploys from `main` via GitHub Actions (`.github/workflows/deploy.yml`).

- Live URL: `https://bymiti.github.io/mtschool/`
- Build: `npm run build` (SvelteKit static, output to `build/`)
- Deploy mechanism: `actions/upload-pages-artifact` + `actions/deploy-pages`, phiên bản pin trong `.github/workflows/deploy.yml`
- Concurrency: `pages-deploy` group, cancel-in-progress disabled (so a force-pushed retry doesn't abort an in-flight rollback)

## Rollback

GitHub Pages keeps the last successful deployment. To roll back:

1. Find the offending commit on `main`: `git log --oneline main`
2. Revert it: `git revert <sha>` and push to `main`
3. The next workflow run rebuilds and re-deploys the prior good state
4. Verify the live site

If the workflow itself is broken (e.g., bad `deploy.yml` change), use the GitHub UI to re-run a previous successful deployment from the **Deployments** tab.

## CI

- A push to `main` is gated by `.github/workflows/deploy.yml` alone: version files agree, lint, format:check, check, test, `stubs -- --strict` (every unwritten lesson is on `scripts/allowed-stubs.json`), build, size-report. Any failure stops the deploy, so the live site keeps the previous version.
- `.github/workflows/ci.yml` runs the same steps on pull requests only.
- The type check needs more than Node's default 4 GB heap, so the `check` script sets 6 GB (peak about 5.5 GB of memory in all); tests and build fit the default. The steps took 7 to 10 minutes on 4 local cores, and the job has 30.
- Local equivalent: `npm ci`, then `npm run lint && npm run format:check && npm run check && npm test && npm run stubs -- --strict && npm run build && npm run size-report`

## Domain migration trigger

Per plan, buy a `.vn` / `.com.vn` domain only when ANY of:

1. **500 unique sessions** in any rolling 30-day window post-launch, OR
2. **1 organic teacher share** (Facebook group, Zalo, or school chat — verified, not founder-initiated), OR
3. **≥5 modules shipped** (signals content sustainability and amortizes the domain cost)

If none hit within 90 days of soft launch, stay on `bymiti.github.io/mtschool/`.

When the trigger fires:

1. Register the domain (VN registration: passport scan + address proof + MIC filing, 7–14 days)
2. Add `CNAME` file at repo root with the new domain (e.g. `example.com`)
3. Configure custom domain in GitHub Pages settings (Settings → Pages → Custom domain)
4. Update `vite.config.js`: change the SvelteKit `paths.base` default from `/mtschool` to `/`, update any hardcoded references (the home link in `static/404.html`). Or update the workflow `env:` block.
5. Set the new host in `paths.origin` in `vite.config.js` (or `SITE_ORIGIN` in the workflow). Canonical links, `og:url` and `/sitemap.xml` all follow it
6. Wait 24h, then update sitemap submission in Google Search Console
7. Set up 301 redirects (GitHub Pages handles this automatically once the custom domain is the primary)

## Things to NOT do

- Never `git push --force` to `main`.
- Never edit `VERSION` or `package.json.version` independently — they must agree.
- Never change the `paths.base` default in `vite.config.js` without simultaneously updating the deploy workflow `env:` and any hardcoded internal links.
- Never run `npm install` in CI. Workflows use `npm ci`, so change dependencies locally and commit `package-lock.json`.

## Dependency holds

- `typescript` stays at 6: with TypeScript 7, `svelte-check` needs the experimental `@sveltejs/ts-content-mapper` package and also reports errors inside `node_modules`.
- `prettier-plugin-svelte` stays at 4.1: version 4.2 lays out about 600 templates differently. Move up in a commit that holds only the reformatting.

## Bundle notes

- **KaTeX** (`katex@^0.19`) is loaded site-wide via `import 'katex/dist/katex.min.css'` in `+layout.svelte`. CSS + woff2 fonts add ~280KB total to the static asset payload. Lesson content is rendered at build time (`src/lib/core/render-content.server.js`), so reading a lesson costs only the CSS + fonts. KaTeX **JavaScript** is a separate lazy chunk that loads only with a widget whose formulas change (`src/lib/components/tex.svelte`). If Lighthouse perf drops below 90 after content growth, consider scoping CSS imports per-route.
