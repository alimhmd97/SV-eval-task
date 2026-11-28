# 4. Home

**Status:** ✅ Done
**Where:** the Home tab
**Code:** `app/(app)/home/`, `lib/finance/`

## Test checklist

- [x] Inbox bell: the unread badge count is correct, and tapping it opens Notifications.
- [x] Pace card: shows "spent of budget" and a message that fits the situation (good / careful / over).
- [x] Pace card: the "At this pace: X by month end" projection looks reasonable.
- [x] Pace card with no budget: shows "Set a monthly budget to see your pace".
- [x] Savings card: shows the progress bar and "saved of target", or the "Add a savings goal" hint.
- [x] Tip of the day: shows a tip with a source badge (AI or "From your numbers"), plus the fallback note when AI is off.
- [x] Upcoming bills: listed by due date, or the empty state.
- [x] Spending chart (this month): bars match Activity.
- [x] Category budgets preview (Detailed mode only).
- [x] Simple mode hides the charts and category parts and keeps the essentials.
- [x] "Ask the advisor" opens the Advisor.
- [x] Adding an SMS updates every card without a reload.

## Review notes

- Removed the greeting and the Latest alerts card (the bell is enough).
- Chart changed from "last 14 days" to this month.
- Tip of the day verified with AI (BYOK).
