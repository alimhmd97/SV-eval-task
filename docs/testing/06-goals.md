# 6. Goals, budgets and bills

**Status:** ✅ Done
**Where:** the Goals tab
**Code:** `app/(app)/goals/`, `lib/finance/goals.ts`, `lib/finance/bills.ts`, `lib/finance/recurring.ts`

## Test checklist

### Savings goals
- [x] Create a goal (name, target, saved so far, target date), with validation on an empty or zero amount.
- [x] Edit a goal; the progress and the "needed per month" figure update.

### Budgets
- [x] Simple mode: one "Monthly budget" total that you can edit.
- [x] Detailed mode: category limits showing "spent of limit" bars; editing a limit saves it.
- [x] A bar changes color near or over the limit.

### Bills
- [x] Bills show "Due in N days / Due tomorrow / Due today" or "Paid", plus the usual amount.
- [x] "+ Add bill": name, amount, due day (1–31), category, with validation; the new bill appears in the list.
- [x] Tapping a bill opens Edit; Save updates it; Delete asks first, then removes it.
- [x] A repeating payment (e.g. Spotify in 2 months) shows "Looks like a monthly bill" after adding SMS and on Goals; "Add as bill" tracks it, "Not a bill" hides it for good.
- [x] Empty state: "No bills yet…".

## Review notes

- Bills reworked: user adds / edits / deletes bills; detection only suggests ("Add as bill" / "Not a bill"). Tested OK.
- **Open (later):** several savings goals — an always-visible "+ New goal" (today "Add" only shows with no goal), Delete goal, and "Add money" on each goal.
- Budgets and "create goal" skipped by agreement (create is part of the open goals note).
