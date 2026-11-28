# Flous AI — Business in brief

Flous AI reads the payment SMS people in Egypt get from banks and wallets and turns them into a spending tracker. You don't have to type anything.

## Plans

There are 2 plans: **Free** and **Paid**.

There are two ways to pay:

- **Subscription:** about 99 EGP a month, for example.
- **Your own API key:** free for us; the user pays the AI provider directly.

### Free

- Every payment SMS becomes a transaction (amount, merchant, category).
- Every transaction gets a tag: keep, review or cut.
- Monthly budget and per-category limits, with alerts at 80% and 100%.
- A spending bar that shows "Am I doing well this month?"
- A savings goal, with how much to save each month.
- Bill reminders before the due date.
- Charts: spending by category, top merchants, this month vs last month.

### Paid adds

- Smarter AI tagging, with a reason for each payment ("cut: 4th delivery this week").
- A tip of the day.
- A month-end summary.
- A chat advisor for money questions (up to 50 questions a month on the subscription).

## Where AI is used

Each task gets a model that matches how hard it is and how often it runs, so tokens are only spent on a strong model where it matters:

| Where | What AI does | How often | Model |
| --- | --- | --- | --- |
| New SMS | Reads the SMS and tags the payment | Every SMS | **Cheap + fast** (simple task, runs the most) |
| Home | Writes the tip of the day | Once a day | **Mid-level** (short text from ready numbers) |
| Month end | Writes the month summary | Once a month | **Mid-level** |
| Advisor chat | Answers the user's questions | Each question | **Mid-level** (needs reasoning; capped at 50 a month) |

Everything else (bars, alerts, budgets, charts) is plain math. It uses no AI and costs nothing.

## Keeping AI cost low

- **Models are config:** model names live in `.env`, so a cheaper or smarter model can be swapped in without touching code.
- **AI runs rarely:** once a day for the tip, once a month for the summary, and chat is capped at 50 questions a month.
- **Small prompts:** the AI gets the month totals, not the full history.
- **Rules as a safety net:** if AI fails or isn't available, the app falls back to its own rules, at no cost.
