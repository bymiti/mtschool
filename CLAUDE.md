# mtschool

One SvelteKit app for six school subjects. Before any work, read `README.md`, then the
document in `docs/` for the area you change:

- `docs/kien-truc.md`: routes, folders, curriculum modules, theme and size limits.
- `docs/soan-bai.md`: the contract of a textbook lesson. To write the lessons of a chapter,
  use the `write-lesson` skill.
- `docs/chuyen-sau-thuat-toan.md`: the algorithm extension at `/tin-hoc/chuyen-sau/`. To write
  its lessons, use the `write-dsa-lesson` skill.

`RUNBOOK.md` covers deploy and rollback.

`AGENTS.md` is a symlink to this file and `.agents/skills` to `.claude/skills`, so every
agent reads the same instructions and skills. Edit only `CLAUDE.md` and `.claude/skills/`.
