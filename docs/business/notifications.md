# Notifications

This is a web POC, so there are **no real push notifications**. Every notification the product needs is listed below. The ones that depend on a **date, a schedule or a threshold** the demo can't easily reach get a **trigger button** in the Notification Simulator; the button's tooltip says **when the real app would send it**. The ones that fire on their own when an SMS is added (`sms_captured`, `budget_100`, `pace_warning`) have **no button** — add an SMS to see them.

## Catalog

| type | Title (en) | Example body | Real-app trigger (tooltip text) | Mode |
| --- | --- | --- | --- | --- |
| `sms_captured` | Payment recorded | Talabat · 450 EGP · tagged Cut | Sent seconds after a bank/wallet payment SMS arrives and is parsed. | both |
| `budget_80` | 80% of Food budget used | 2,400 of 3,000 EGP, 9 days left | Sent once per category per month when spending crosses 80% of its limit. | detailed |
| `budget_100` | Food budget reached | You've spent 3,000 of 3,000 EGP | Sent once per category per month when spending reaches 100% of its limit. | both |
| `monthly_over` | Over your monthly budget | 800 EGP over, mostly on delivery | Sent once when total monthly spending passes the monthly budget. | both |
| `pace_warning` | Spending too fast | At this pace you'll spend 12,400 of 10,000 EGP | Sent at most once a week, on a day the pace state turns yellow or red. | detailed |
| `big_payment` | Unusual payment | 2,100 EGP at Carrefour, 3× your usual | Sent right after a single payment above 2× the usual amount for its category. | detailed |
| `bill_due_3d` | WE Internet due in 3 days | About 550 EGP | Sent at 10:00, 3 days before a tracked bill's usual date (added by the user, or a detected one they accepted). | both |
| `bill_missed` | Did you pay Electricity? | No payment seen 3 days after the usual date | Sent 3 days after a bill's usual date with no matching payment. | detailed |
| `goal_progress` | Halfway to your goal | 10,000 of 20,000 EGP saved | Sent at 25%, 50%, 75% and 100% of a savings goal. | both |
| `goal_behind` | Behind on your savings goal | Save 2,500 EGP this month to stay on track | Sent on the 20th if this month's saving is below the required monthly amount. | both |
| `tip_of_day` | Today's tip | You ordered delivery 4 times this week… | Sent daily at 19:00 (AI, needs an AI plan). | both |
| `month_summary` | Your November summary | You spent 9,200 EGP, saved 800… | Sent on the 1st of each month at 09:00 (AI). | both |

Simple mode only shows notifications marked **both**.

## Notification Simulator (UI)

Location: **More → Notification Simulator**, and on desktop a "Notification Simulator" link at the bottom of the sidebar (next to "Restart app"), visible only when `NEXT_PUBLIC_DEMO_MODE=true`.

- A card list, one card per simulated type (`SIMULATOR_TYPES` in the catalog — every type except the SMS-triggered ones above): icon, title, a short "When:" line, and a **Send** button.
- An **info icon** next to each title opens a tooltip (long-press on touch) with the full "Real-app trigger" text.
- Tapping **Send**:
  1. builds the notification from **current real data** where possible (real category, real amounts), else the example body;
  2. shows an in-app **phone-style banner** that slides down from the top (app icon, title, body, "now"), auto-dismisses after 5 s, swipe up to dismiss, tap to open the related screen;
  3. saves it through the mock API (`NOTIFICATIONS.CREATE` → `localStorage`, no database) so it appears in the **Inbox** (bell icon on Home header with unread badge).
- A **"Send all in order"** button plays the full month story with 2 s gaps, for demos.
- Respect mode: in Simple mode, cards for `detailed`-only types are shown disabled with the note "Detailed mode only".

## Code

- Catalog as data: `lib/notifications/catalog.ts` — `{ type, icon, titleKey, bodyKey, whenKey, modes, deepLink, build(ctx) }`. All text via `next-intl` keys.
- Banner: `components/notifications/notification-banner.tsx` + a small `zustand` store `useBannerStore` (queue, show one at a time).
- Simulator screen: `app/(app)/more/notifications-simulator/page.tsx` with `_notifications-simulator/` private folder.
- Real triggers (later phases) call the same `build(ctx)` so simulator and real logic never drift.
