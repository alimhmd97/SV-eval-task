# 8. Notifications (banner, inbox, simulator)

**Status:** ⬜ Not tested
**Where:** Home bell → Notifications · More → Notification Simulator
**Code:** `components/notifications/`, `lib/notifications/`, `app/(app)/notifications/`, `app/(app)/more/notifications-simulator/`

## Test checklist

### Banner
- [x] It slides down from the top, then hides after about 5 s.
- [ ] Swiping it up dismisses it.
- [ ] Tapping it opens the right screen (its deep link).
- [ ] Several notifications in a row queue up and show one at a time.

### Inbox
- [ ] Newest first, with unread items clearly marked.
- [ ] Swiping a card (or tapping it) marks it read, and the bell count drops.
- [ ] "Mark all as read" works.
- [ ] Empty state.
- [ ] Simple mode only shows the notification types meant for Simple.

### Simulator
- [ ] 9 notification types are listed (no button for Payment recorded, Budget reached or Spending too fast — they fire when you add an SMS), each with an info popover saying when the real app would send it.
- [ ] Each "Send" button shows a banner and adds the notification to the inbox, with real numbers from your data.
- [ ] Every Send button works in Simple and Detailed mode (mock text when there's no matching data).

### Real triggers (from adding SMS)
- [ ] Budget at 80% and 100%, monthly budget over, big payment (more than 2× the usual), and a pace warning.
- [ ] A once-per-month alert doesn't fire twice in the same month.

## Review notes

_(write what you see here)_
