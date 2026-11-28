# 10. Plans and AI keys

**Status:** 🚫 Not built (UI) — skipped for now, by agreement
**Where:** More → Plans
**Code:** `app/(app)/more/plans/` (read-only screen); the mock endpoints and mutations are ready in `query/me`, `query/billing`

## Already working (data side only)

- `PATCH /me/plan`, `PUT/DELETE /me/api-key`, `POST /billing/subscribe` (card `4000000000000002` → declined), `POST /billing/cancel`.

## Test checklist (once the UI is built)

- [ ] The plan picker for Free / Bring your own key / Subscription shows the current plan.
- [ ] BYOK sheet: a key that doesn't start with `sk-or-` shows the format error; Save shows the masked key `Key …abcd`.
- [ ] BYOK: the key is gone after the browser tab closes, and the "Enter it again" message shows.
- [ ] Remove key: asks for confirmation, then turns AI off.
- [ ] Subscription: the card form shows about 1.5 s of "processing", then success.
- [ ] Subscription: the decline card shows the declined state.
- [ ] Cancel subscription: returns to Free and shows a toast.
- [ ] After switching plans, the Advisor, tip and summary switch to AI mode.

## Review notes

_(write what you see here)_
