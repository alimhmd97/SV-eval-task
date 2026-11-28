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
- [ ] Bills show "Due in N days / Due tomorrow / Due today" or "Paid", plus the usual amount.
- [ ] Auto-detected bills show the "Auto-detected" badge.
- [ ] Empty state: "No recurring bills detected yet".

## Review notes

_(write what you see here)_
