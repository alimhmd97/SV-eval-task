# Flous AI (proof of concept)

Mobile-first web app that turns Egyptian bank and wallet SMS into tagged transactions, budgets and savings progress. **Front-end only:** no backend, no database — demo data is imported from `data/seed.json` and kept in your browser.

```bash
bun install
bun dev            # http://localhost:3000 — use a 390px-wide device view
bun run validate   # lint + typecheck
bun test           # parser, tagger, finance and seed tests
```

Reset the demo: More → Settings → Reset demo data.

Docs: start with [AGENTS.md](AGENTS.md), then `docs/business/` (product) and `docs/dev/` (code patterns). Approved changes are logged in [docs/decisions.md](docs/decisions.md).
