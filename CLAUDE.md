# CLAUDE.md

All project instructions live in **AGENTS.md**. Read it first, every session.

@AGENTS.md

Quick reminders (details in AGENTS.md):

- Build **one phase at a time** (see `docs/business/build-plan.md`). Stop and report when a phase is done.
- **Front-end only.** No backend, no database: data comes from `data/seed.json` through the in-browser mock API (`lib/mock-api/`). See `docs/dev/data-layer.md`.
- **Mobile app on small screens, normal web UI on desktop (≥ 1024px: sidebar + side panels).** Mobile: no tables, cards only. Desktop may use a real table for data lists. No hover-only UI. Read `docs/dev/mobile-ux.md` before building any screen.
- Copy the patterns in `docs/dev/` exactly (forms, data layer, lists, file structure).
- Use **Bun**, never npm.
- At the end of a task, run the **self-improve** skill: propose doc updates, apply only after approval, log in `docs/decisions.md`.
