# Runbook — mtphysics

## Deployment

Production deploys from `main` via GitHub Actions (`.github/workflows/deploy.yml`, synced from mtmath).

- Live URL: `https://bymiti.github.io/mtphysics/`
- Build: `npm run build` (SvelteKit static), with `SITE_BASE=/mtphysics` in CI
- Deploy mechanism: `actions/upload-pages-artifact` + `actions/deploy-pages`; versions are pinned in `.github/workflows/deploy.yml`
- Pages source: GitHub Actions (`build_type=workflow`)
- Concurrency: `pages-deploy` group, cancel-in-progress disabled
- Gate: a push to `main` is checked by `deploy.yml` alone (version files agree, lint, format:check, check, test, `stubs -- --strict`, build, size-report). Any failure stops the deploy, so the live site keeps the previous version. `ci.yml` runs the same steps on pull requests only.

## Rollback

GitHub Pages keeps the last successful deployment. To roll back:

1. Find the offending commit on `main`: `git log --oneline main`
2. Revert it: `git revert <sha>` and push to `main`
3. The next workflow run rebuilds and re-deploys the prior good state
4. Verify the live site

If the workflow itself is broken, re-run a previous successful deployment from the **Actions** tab, then fix the workflow in mtmath and sync it here.

## Syncing the shared core

Shared code (core, routes, scripts, configs, workflows) comes from `bymiti/mtmath`:

1. Change and commit it in mtmath.
2. From a clean mtmath checkout: `scripts/sync-core.sh <path to mtphysics>`.
3. Here: `npm install`, then lint, format:check, check, test, `stubs -- --strict`, build and size-report; commit the sync on its own, with the new `CORE_VERSION`.
4. If a chapter of grades 6-9 changed in mtphysics, mtchemistry or mtbiology, run `node scripts/build-sister-chapters.js <mtphysics> <mtchemistry> <mtbiology>` in mtmath and commit `src/lib/curriculum/sister-chapters.json` in each site.

Never edit a file carrying the "Synced from bymiti/mtmath" header in this repo.

## Dependency holds

`package.json` ranges come from mtmath. `typescript` stays at 6 and `prettier-plugin-svelte` at 4.1; the reasons are in the mtmath runbook. `npm update` keeps both.

## Things to NOT do

- Never `git push --force` to `main`.
- Never edit `VERSION` or `package.json.version` independently — they must agree.
- Never re-run `scripts/import-curriculum.js --force` over hand-edited `lop-N.json` files without reviewing the diff.
