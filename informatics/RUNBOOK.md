# Runbook — mtinformatics

## Deployment

Production deploys from `main` via `.github/workflows/deploy.yml`.

- Live URL: `https://bymiti.github.io/mtinformatics/`
- Build: `npm run build` (SvelteKit static, output in `build/`)
- Mechanism: `actions/upload-pages-artifact` + `actions/deploy-pages`; Pages source is set to "GitHub Actions"
- Concurrency: `pages-deploy` group, cancel-in-progress disabled so a retry never aborts an in-flight rollback

## Rollback

1. Find the bad commit: `git log --oneline main`
2. `git revert <sha>` and push to `main`
3. The next workflow run redeploys the previous good state

If the workflow itself is broken, open the last successful **Deploy to GitHub Pages** run in the **Actions** tab and choose **Re-run all jobs**; it rebuilds that commit and publishes it.

## CI

A push to `main` is gated by `.github/workflows/deploy.yml` alone: version files agree, lint, format check, type check, tests, `npm run stubs -- --strict`, build, size report. Any failure stops the deploy, so the live site keeps the previous version. `.github/workflows/ci.yml` runs the same steps on pull requests only.

## Things to not do

- The base path comes from the `SITE_BASE` env var, defaulting to `/mtinformatics` in `svelte.config.js`; the deploy workflow sets the same value explicitly. Change both together.
- Never edit `VERSION` or `package.json` `version` independently — they must agree.

## Dependencies

- `package.json#overrides` pins `cookie` to 0.7.2 because `@sveltejs/kit` still declares `cookie@^0.6.0`, which resolves to a version with an out-of-bounds character bug in cookie name and path parsing (GHSA-pxg6-pf52-xh8x). Drop the override once Kit requires `cookie@^0.7`.
- `svelte` is held at `~5.57.1` and `prettier-plugin-svelte` at `~4.1.1`. Newer Svelte minors deprecate the `{@const}` tag, and `npm run check` fails on warnings; the 4.2 plugin reformats well over a hundred pages. To lift the hold, replace every `{@const}` tag, run `npm run format`, and widen both ranges back to `^` in the same change.
