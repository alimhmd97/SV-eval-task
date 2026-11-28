# 6. Goals, budgets and bills

**Status:** ⬜ Not tested
**Where:** the Goals tab
**Code:** `app/(app)/goals/`, `lib/finance/goals.ts`, `lib/finance/bills.ts`, `lib/finance/recurring.ts`

## Test checklist

### Savings goals
- [ ] Create a goal (name, target, saved so far, target date), with validation on an empty or zero amount.
- [ ] Edit a goal; the progress and the "needed per month" figure update.

### Budgets
- [ ] Simple mode: one "Monthly budget" total that you can edit.
- [ ] Detailed mode: category limits showing "spent of limit" bars; editing a limit saves it.
- [ ] A bar changes color near or over the limit.

### Bills
- [x] Bills show "Due in N days / Due tomorrow / Due today" or "Paid", plus the usual amount.
- [x] "+ Add bill": name, amount, due day (1–31), category, with validation; the new bill appears in the list.
- [x] Tapping a bill opens Edit; Save updates it; Delete asks first, then removes it.
- [x] A repeating payment (e.g. Spotify in 2 months) shows "Looks like a monthly bill" after adding SMS and on Goals; "Add as bill" tracks it, "Not a bill" hides it for good.
- [x] Empty state: "No bills yet…".

## Review notes

_(write what you see here)_
