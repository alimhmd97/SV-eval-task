# Flous AI — How the docs keep the code consistent

AI agents write most of this code. If nothing guides them, each session makes up its own patterns. The docs give every agent the same rules, and those rules get better as the project goes on.

## The flow

```
prompt ──► AGENTS.md ──► picks the docs for this task ──► code
                                                           │
   docs ◄── approved by developer ◄── self-improve ◄───────┘
```

1. **`AGENTS.md`** is the entry point. `CLAUDE.md` points to it. It holds the hard rules and a table that sends each kind of task to the docs it needs.
2. **The agent reads only those docs.** A form task reads `forms.md`, and a list task reads `lists-and-cards.md`.
3. **Each doc sets rules and shows real code from the repo**, so new code copies a working example instead of guessing.
4. **Self-improve** runs at the end of a task and turns what it learned into doc updates.

## What the docs contain

| Doc | Rules + examples for |
| --- | --- |
| `file-structure.md` | Where every file goes |
| `conventions.md` | Naming, imports, translations, money format |
| `data-layer.md` | Fetching and saving data |
| `forms.md` | Every form |
| `lists-and-cards.md` | Every list |
| `mobile-ux.md` | Mobile-app feel on every screen |

Business docs (`docs/business/`) cover *what* to build: the spec, the build plan, AI and plans, and notifications.

**Example rule (file structure):** if one screen uses a file, it stays in that screen's private `_feature/` folder. When 2 or more screens use it, it moves to the shared `components/`, `hooks/` or `lib/` folders. That's why every screen has the same layout:

```
app/(app)/activity/
├── page.tsx       # thin: title + screen
└── _activity/     # screens/ components/ forms/ form-options/ hooks/
```

## Self-improve: the docs learn

At the end of a task, `.claude/skills/self-improve/` reviews the session and proposes doc updates:

- **Repeated pattern:** anything built the same way twice becomes a documented pattern with an example.
- **Correction:** when the developer says "don't do X", that becomes a rule.
- **Drift:** if the code and a doc disagree, it fixes the doc or asks which one is wrong.

The developer approves each change before it's written, and one-off details are never saved. Each correction is given once, and every later session follows it.
