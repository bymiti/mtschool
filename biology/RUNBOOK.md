# Runbook — mtbiology

## Deployment

Production deploys from `main` via GitHub Actions (`.github/workflows/deploy.yml`, synced from mtmath).

- Live URL: `https://bymiti.github.io/mtbiology/`
- Build: `npm run build` (SvelteKit static), with `SITE_BASE=/mtbiology` in CI
- Deploy mechanism: `actions/upload-pages-artifact` + `actions/deploy-pages`; versions are pinned in `.github/workflows/deploy.yml`
- Gate: `deploy.yml` alone checks that the version files agree, then runs lint, format:check, check, test, `stubs -- --strict`, build and size-report. Any failure stops the deploy, so the live site keeps the previous version. `ci.yml` runs the same steps on pull requests only.
- Pages source: GitHub Actions (`build_type=workflow`)
- Concurrency: `pages-deploy` group, cancel-in-progress disabled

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
2. From a clean mtmath checkout: `scripts/sync-core.sh <path to mtbiology>`.
3. Here: `npm install`, then lint, format:check, check, test, `stubs -- --strict`, build and size-report; commit with the new `CORE_VERSION`.

Never edit a file carrying the "Synced from bymiti/mtmath" header in this repo.

When a chapter of grades 6-9 is added, renamed or moved on any of the three science sites, run `node scripts/build-sister-chapters.js <mtphysics> <mtchemistry> <mtbiology>` from mtmath and commit the changed `src/lib/curriculum/sister-chapters.json` in each site.

## Dependency holds

`package.json` ranges come from mtmath, which holds `typescript` at 6 and `prettier-plugin-svelte` at 4.1; its RUNBOOK gives the reasons. Update within the ranges with `npm update`.

## Things to NOT do

- Never `git push --force` to `main`.
- Never edit `VERSION` or `package.json.version` independently — they must agree.
- Never re-run `scripts/import-curriculum.js --force` over hand-edited `lop-N.json` files without reviewing the diff.
