# 1. Onboarding

**Status:** ✅ Done
**Where:** first visit, or More → Settings → Reset demo data
**Code:** `app/(onboarding)/onboarding/`

## Test checklist

- [x] A first visit (or a reset) opens onboarding, not Home.
- [x] The step counter reads "Step 1 of N" and moves forward with Next.
- [ ] Start step (new): "Explore with demo data" keeps the sample SMS, bills and goal; "Start from scratch" opens an empty app (no transactions, bills, goal or alerts) with budget and goal fields empty. Plan and API key stay.
- [ ] There is no mode step (3 steps: start, budget, goal), and the app opens in Detailed mode. Simple can still be picked in More → Settings.
- [x] Budget step: leaving it empty shows "Enter your monthly budget" and blocks Next.
- [x] Budget step: the number keyboard opens on a phone, and the amount saves in EGP.
- [x] Goal step: you can pick a goal or press Skip.
- [x] Back returns to the previous step and keeps what you entered.
- [x] Start opens Home, which shows the budget and goal you entered.
- [x] Reloading the page after Start stays in the app and doesn't restart onboarding.

## Review notes

_(write what you see here)_
