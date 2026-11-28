# 9. Advisor chat

**Status:** ⬜ Not tested
**Where:** Home → "Ask the advisor", or More → Advisor chat
**Code:** `app/(app)/advisor/`, `lib/mock-api/handlers/advisor.ts`, `lib/finance/advice.ts`

> ⚠️ On the Free plan the chat is locked, and the Plans screen can't switch plans yet (see [10-plans.md](10-plans.md)). To test it we need the plan switch, or a temporary switch.

## Test checklist

### Locks
- [ ] Free plan: the lock card shows a "See plans" button that opens Plans.
- [ ] Simple mode: the lock card has "Switch to Detailed", and one tap unlocks the chat.

### Chat
- [ ] An empty chat shows the intro and 4 suggestion chips; tapping a chip sends it.
- [x] Shows "Thinking…" first, then the answer streams in word by word.
- [ ] Stop cuts the answer off and keeps the part already shown.
- [x] Answers use your real numbers (spending, budget left, top category, goal).
- [x] Arabic questions get Arabic answers. (n/a — Arabic hidden for now)
- [ ] With AI off, each answer shows the "From your numbers" label and the fallback note.
- [ ] History stays after a reload.
- [ ] Clear chat asks for confirmation, then empties the chat.

### Usage (sub plan)
- [ ] The header chip reads "N / 50" on the subscription, or a plain count with your own key.
- [ ] Reaching 80% shows the warning banner, and at 50 the chat stops with a limit message.
- [ ] The count resets in a new month.

## Review notes

_(write what you see here)_
