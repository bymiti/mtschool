# mtinformatics

Learn data structures and algorithms by stepping through them. Every lesson runs the real algorithm on input you control — play, pause, rewind, and watch the cost add up. The site is built for desktop screens first.

Live: https://bymiti.github.io/mtinformatics/

## Lessons

The curriculum in `src/lib/curriculum/dsa.json` drives the site. It holds 186 lessons in 34 topics over three levels: Foundations, Core algorithms, and Advanced topics. All 186 are written. A topic is a curriculum chapter, and its slug is the first part of every lesson URL (`/<topic>/<slug>/`). Each lesson has a kind:

- **Theory**: one algorithm or structure, stepped through on input you control.
- **Practice**: a hands-on problem runner or sandbox for the topic, with answer-checked questions.
- **Review**: one per level, a quiz that mixes every topic of that level.

The home page groups topics by level, each topic hub lists all of its planned lessons in book order, and previous and next links follow the same order. Once a learner has solved practice questions, the home page and the topic hubs mark each of those lessons with its count ("2/5") or "Xong" (done). A lesson added to the curriculum before it is written gets a `noindex` stub page with its key ideas and planned interaction, so every link works; `npm run stubs` lists any.

## Develop

Requires Node 24+ and npm.

```sh
npm install
npm run dev       # http://localhost:5173/mtinformatics/
npm test          # Vitest: engine, player, and page interaction tests
npm run lint      # ESLint
npm run format:check  # Prettier (npm run format to fix)
npm run check     # svelte-check with strict JSDoc types, warnings fail
npm run build     # static output in build/
npm run size-report  # gzip size of every client JS chunk after a build; fails over 60 KB
npm run stubs     # unwritten lessons per topic; `-- <topic>` lists one, `--strict` exits 1 on any
npm run preview   # serve build/
```

Size budget: no client JS chunk may pass 60 KB gzip. The deploy and pull-request workflows run `npm run size-report` after the build and fail on a bigger one, so a page-wide import such as the whole lesson registry cannot slip into every page unnoticed. It also fails when `build/thuat-ngu/index.html` is missing or passes 540 KB raw, 100 KB gzip, or 40 KB of `class` attributes.

## Deploy

`main` deploys to GitHub Pages through `.github/workflows/deploy.yml`, the only gate on a push: it checks that `VERSION` and `package.json` agree, then runs lint, format check, type check, tests, `npm run stubs -- --strict`, build and size report, and publishes only when all pass. `.github/workflows/ci.yml` runs the same steps on pull requests. See `RUNBOOK.md` for rollback.

`static/404.html` is a hand-written, script-free page that GitHub Pages serves for unknown URLs; its home link assumes the `/mtinformatics/` base path.

## Architecture

- **Static site**: SvelteKit + `@sveltejs/adapter-static`, every route prerendered, `paths.base = '/mtinformatics'` (override with `SITE_BASE`), prerender origin `https://bymiti.github.io` (override with `SITE_ORIGIN`). `/sitemap.xml` lists the home page, every topic hub and every lesson.
- **Language**: JavaScript only. Types live in JSDoc and are checked by `svelte-check` (`checkJs` + `strict`).
- **Numbers**: decimals are shown with a comma through `src/lib/components/number-format.js`; the point stays in pseudocode and `accept` lists, and `vietnamese-copy.test.js` rejects it in copy.
- **Styling**: Tailwind 4 via `@tailwindcss/vite`. The shared visualizer palette (`state-compare`, `state-sorted`, `state-path`, …) is defined in `@theme` in `src/app.css`.
- **Algorithm engines** (`src/lib/algo-engine/`): pure, DOM-free modules. Each algorithm runs once and returns a trace — an array of immutable frames carrying the data state, highlighted indices, running counters, and the pseudocode line. Rewinding is just showing an earlier frame.
- **Player** (`src/lib/player/player.svelte.js`): shared step/rewind/scrub/autoplay over any trace, driven by `step-controls.svelte`, which also stops playback on unmount. `code-panel.svelte` highlights the pseudocode lines each frame executes.
- **Shared visualizers** (`src/lib/components/`): SVG building blocks that lessons configure with plain data and state callbacks: `array-strip` (cells, named pointers, half-open windows), `linked-list-view`, `stack-queue-view`, `tree-view` (binary or n-ary trees and forests), `heap-view` (implicit tree plus array), `union-find-forest` (parent array as a forest), `graph-canvas` (fixed-position graph that can also be an editor), and `dp-table` (table with dependency arrows). They share the state palette through `visual-state.js`, name every element for screen readers, and with an `onselect` prop turn into roving-focus buttons. Their pure logic lives beside them in `tree-layout.js` and `graph-editor.js`.
- **Practice**: `practice-block.svelte` renders answer-checked questions (number, choice, multi, text, order) from plain data, with hints revealed one at a time, a solution after the first try, and a per-viewer "Solved" tick in `localStorage`. `answer-check.js` checks answers (a point or a comma as the decimal mark; digits may be grouped in threes by spaces, or by points or commas when the grouped value is the answer; Big-O spelling folded) and `exerciseProblems()` lets tests reject a malformed question. Review lessons are quiz pages built from it. `progress.js` reads and writes the solved questions, stored per lesson under `mtinformatics:practice:<slug>`; `progress-mark.svelte` shows them beside the lesson on the home page and topic hubs, after mount only, so the first render equals the prerendered page. The question counts come from the pages' server load, not from lesson copy in the client.
- **Shared UI**: button tiers (`btn-primary`, `btn-secondary`, `btn-outline`, `btn-icon`), `field`, and `focus-ring` are Tailwind `@utility` classes in `src/app.css`; `segmented-control.svelte` is the shared radio toggle. Visualizer building blocks: `bar-chart.svelte` (bars with an optional buffer row), `chip-list.svelte` (queue, stack, and log chips), and `grid-board.svelte` (editable grid with pointer painting, keyboard navigation, and a transposed layout on phones); the `terrain-mud` utility hatches weighted cells. Grid lessons share their editing state (walls, start, goal, tools, notices) through `src/lib/player/grid-editor.svelte.js` and their cell copy through `src/lib/lessons/grid-copy.vi.js`.
- **Sister sites**: the footer links the other four subject sites, listed in `src/lib/site/sister-sites.js`. They share the host, so the links are plain `rel="external"` hrefs outside this site's base path.
- **Security**: `svelte.config.js` sets a hash-based Content Security Policy, emitted as a meta tag on every prerendered page.
- **Theme**: the whole site uses the THPT age band (`data-band="thpt"` on the layout root): tokens and the `decor-*` classes live in the theme block of `src/app.css`, and the subject artwork (hand-drawn SVGs) and tints in `src/lib/site/`. Decoration sits only in the page gutters, the ribbon under the header and the home spot, never behind text; `src/lib/site/decor.test.js` enforces the byte budget and the SVG element allowlist.
- **Curriculum** (`src/lib/curriculum/`): `dsa.json` lists three levels of chapters and their lessons (title, kind, key ideas, planned interaction). A chapter is a topic: its slug is the topic key in every URL, and `index.js` derives `topics` and `topicOrder` from it, so `src/lib/i18n/site.vi.js` holds only chrome strings. The site is written in Vietnamese; `src/lib/i18n/glossary.js` lists the English it may keep (glosses in parentheses, names), and `vietnamese-copy.test.js` checks every copy module for NFC text, new-style tone marks and English leftovers. The home page groups topics by level, and topic hubs list every planned lesson, marking unwritten ones as coming soon.
- **Stubs and redirects**: `src/routes/[topic]/[slug]/` prerenders every unwritten lesson as a `noindex` stub page (title, kind, key ideas, planned interaction, book-order neighbors). Its `entries()` skips lessons that have a static route, found through the `import.meta.glob('/src/routes/*/*/+page.svelte')` keys in `src/lib/lessons/static-routes.js`. The same route serves the old URLs of moved lessons, listed in `src/lib/curriculum/legacy-redirects.js`, as script-free meta-refresh pages (`/structures/bst/` and `/graphs/dijkstra-grid/`). `npm run stubs` (`scripts/stub-report.js`) counts the stubs per topic. `scripts/import-curriculum.js <manifest.json>` regenerates `dsa.json` from a syllabus manifest, keeping the hand-written chapter blurbs and writing Prettier-formatted JSON.
- **Lessons**: one `+page.svelte` per lesson, wrapped in `lesson-layout.svelte` (intro, takeaways, complexity table). Vietnamese copy is colocated in `src/lib/lessons/<slug>/copy.vi.js`. `src/lib/lessons/registry.js` discovers every copy module with an eager `import.meta.glob` and orders the lessons by the curriculum, which also sets previous and next.
- **Adding a lesson**: pick the lesson's slug and topic from `dsa.json`, then add `src/lib/lessons/<slug>/copy.vi.js` (its `topic` must be the chapter slug), the engine module plus tests in `src/lib/algo-engine/<slug>.js` (review lessons have none), and the route `src/routes/<topic>/<slug>/+page.svelte` with its interaction tests beside it as `page.test.js` (no `+` prefix, so SvelteKit ignores it). No registry or i18n edit is needed; the registry throws on a copy module whose slug or topic does not match the curriculum. The static route replaces the lesson's stub, and `npm run stubs -- <topic>` shows what is left in the topic. `src/lib/lessons/lesson-content.test.js` checks every written lesson against its kind: theory pages use the step controls, and practice and review lessons carry a well-formed `practice` quiz of at least 5 and 10 questions. The full brief for a lesson author, covering the trace contract, the shared components, the quality bar, and the checks every batch passes, is `.claude/skills/write-lesson/SKILL.md`.

## License

Apache-2.0. See `LICENSE`.
