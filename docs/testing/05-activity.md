# 5. Activity

**Status:** ⬜ Not tested
**Where:** the Activity tab
**Code:** `app/(app)/activity/`

## Test checklist

- [x] The list shows transactions newest first and loads more as you scroll (cards on mobile, a table on desktop).
- [ ] Search by merchant filters the list as you type (e.g. "talabat").
- [ ] Quick chips (All / This month / Last month / To cut) filter the list; All clears everything.
- [ ] The Filters sheet (Date / Type / Category) applies, shows a count on the Filters chip, and the filters stay in the URL after a reload.
- [ ] Empty state: "No transactions here yet", with "Add your first SMS".
- [ ] Tagged by AI transactions show the AI badge.
- [ ] Tapping a card opens the detail sheet: category, paid with, date, reason ("Why"), smart tags, "Tagged by", original SMS.
- [ ] Edit: change the category (option sheet) and note; a note over 140 characters shows an error; Save updates the card.
- [ ] Delete: the confirm sheet names the merchant; confirming removes the transaction and updates budgets.
- [ ] Swipe actions on a card (edit and delete) work on touch.

## Review notes

_(write what you see here)_
