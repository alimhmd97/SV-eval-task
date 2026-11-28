# Product Spec

## The idea

Flous AI reads the payment SMS a user already gets from banks and wallets (CIB, NBE, Banque Misr, InstaPay, Vodafone Cash, Fawry, cards) and turns each one into a tracked, tagged transaction. It then warns, coaches and advises, with no typing.

- **Target user:** individuals in Egypt, SMS in Arabic and English.
- **POC input:** the user pastes SMS text, imports a list or a JSON file, or taps "Simulate incoming SMS". The POC is **front-end only**: no backend, no database; data is kept in the browser.
- **Differentiators vs Cleo, Pockito, Masareef, Masareefy:** per-row smart tags with "cut this" reasons, a monthly "doing well or not" bar, Simple and Detailed modes, and low AI cost.

## Core features

1. **Bill reminders** — detect recurring payments (rent, internet, phone, subscriptions) and remind 3 days and 1 day before due.
2. **Threshold alerts** — monthly limit per category. Alert at 80% and 100%. Alert on any single payment above 2× the user's usual amount for that category.
3. **Savings target** — goal amount + date. Show progress and "save X EGP per month to reach it".
4. **Analysis** — spending by category, top merchants, this month vs last month, daily trend.
5. **Advice** — AI tip of the day, month-end summary, advisor chat.
6. **Per-row smart tags** — every transaction gets:
   - **Cost:** `expensive` | `medium` | `normal` (vs the user's own history)
   - **Need:** `urgent` | `optional`
   - **Action:** `keep` | `review` | `cut`, plus a one-line `reason`

| Example SMS | Cost | Need | Action |
| --- | --- | --- | --- |
| Talabat 450 EGP | expensive | optional | cut — 4th delivery this week |
| Electricity 600 EGP | normal | urgent | keep |
| Netflix 240 EGP | medium | optional | review — unused 3 weeks |

## Progress bars (plain code, no AI)

**Spending pace**

```
pace = (spent / budget) / (dayOfMonth / daysInMonth)
projectedMonthEnd = spent / dayOfMonth * daysInMonth
```

| State | Rule | Message |
| --- | --- | --- |
| good (green) | pace < 0.9 | "Great, you're on pace to save {amount}." |
| careful (yellow) | 0.9 ≤ pace ≤ 1.1, or < 10% budget left | "Slow down: {amount} left for {days} days." |
| over (red) | pace > 1.1, or spent > budget | "You're {amount} over, mostly on {category}." |

**Savings progress:** saved / target, with required monthly saving to hit the date.

**AI usage meter** (subscription only): "AI questions: 12 / 50 this month".

## Two modes

Same data, two views. Toggle in Settings; onboarding asks "Do you want us to handle it, or do you want full control?"

| | Simple | Detailed |
| --- | --- | --- |
| Home | 2 bars + tip of the day + upcoming bills | bars + category budgets + charts |
| Categories | 4 fixed buckets: Needs, Wants, Bills, Savings | full list, editable |
| Transactions tab | hidden | card list with 3 tags |
| Editing | none | edit category, split, note, add cash expense |
| Budgets | one monthly total | limit per category |
| Notifications | only important (over budget, bill due) | all, configurable |
| AI | tip + month summary | + advisor chat |

## Screens (bottom tab bar)

Tabs: **Home · Activity · Insights · Goals · More**. Activity is hidden in Simple mode.

1. **Onboarding** — 3 swipeable steps: demo data or fresh start, monthly budget, savings goal. No mode step: everyone starts in **Detailed**; Simple is a Settings toggle.
2. **Home** — pace bar, savings bar, tip of the day, upcoming bills, latest alerts.
3. **Activity** — transaction cards with tags; tap → detail bottom sheet; "+" FAB opens Add SMS sheet.
4. **Add SMS sheet** — paste box, "Simulate incoming SMS" (random realistic message), import list, import JSON file (`[{ sender, body, receivedAt? }]`).
5. **Insights** — category donut, top merchants, month vs month, daily trend.
6. **Goals** — savings goal, category limits, bills list.
7. **Advisor chat** — opened from Home or More (full-screen, chat UI).
8. **More / Settings** — mode toggle, plan picker, API key, AI usage meter, language, **Notification Simulator**, **Reset data** (POC; onboarding then offers demo data or a fresh start).

## Seed data

Lives in `data/seed.json` and is imported on first load (no database). Dates are relative to today (`daysAgo`, `dayOfMonth`) so the demo never goes stale; SMS reference templates in `lib/sms/templates.ts` and are run through the same parser + tagger as new SMS.

About 60 fake SMS over the last 2 months: CIB, NBE, Banque Misr, InstaPay, Vodafone Cash, Fawry, Talabat, Uber, Carrefour, electricity, internet, Netflix, salary credit, plus a few OTP/ad SMS that must be ignored. Mix Arabic and English.

## Data model

These are the records the in-browser mock API stores in `localStorage` (types in `lib/mock-api/types.ts`). A real backend later should keep the same fields. POC extras: `User.onboarded`, `Transaction.reasonKey/reasonParams` (rule-tagger reasons re-translate when the language changes), `Bill.category`, `Notification.params` (catalog text follows the language).

| Record | Fields |
| --- | --- |
| User | id, name, locale, mode (`simple`/`detailed`), plan (`free`/`byok`/`sub`), encryptedApiKey?, aiCallsThisMonth, monthlyBudgetPiastres |
| SmsRaw | id, userId, sender, body, receivedAt, parsed |
| Transaction | id, userId, smsId?, amountPiastres, direction (`debit`/`credit`), merchant, channel, category, bucket, costTag, needTag, actionTag, reason, occurredAt, note? |
| Budget | id, userId, category, monthlyLimitPiastres |
| Goal | id, userId, name, targetPiastres, savedPiastres, targetDate |
| Bill | id, userId, merchant, usualAmountPiastres, dayOfMonth, lastPaidAt? |
| Notification | id, userId, type, title, body, createdAt, readAt? |
