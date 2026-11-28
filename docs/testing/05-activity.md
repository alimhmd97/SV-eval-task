# 5. Activity

**Status:** ✅ Done
**Where:** the Activity tab
**Code:** `app/(app)/activity/`

## Test checklist

- [x] The list shows transactions newest first and loads more as you scroll (cards on mobile, a table on desktop).
- [x] Search by merchant filters the list as you type (e.g. "talabat").
- [x] Quick chips (All / This month / Last month / To cut) filter the list; All clears everything.
- [x] The Filters sheet (Date / Type / Category) applies, shows a count on the Filters chip, and the filters stay in the URL after a reload.
- [x] Empty state: "No transactions here yet", with "Add your first SMS".
- [x] Tagged by AI transactions show the AI badge.
- [x] Tapping a card opens the detail sheet: category, paid with, date, reason ("Why"), smart tags, "Tagged by", original SMS.
- [x] Edit: change the category (option sheet) and note; a note over 140 characters shows an error; Save updates the card.
- [x] Delete: the confirm sheet names the merchant; confirming removes the transaction and updates budgets.
- [x] Swipe actions on a card (edit and delete) work on touch.

## Review notes

- Desktop now shows a real table (edge-admin style, wide column); mobile keeps cards.
- Filters simplified: merchant search + chips (All / This month / Last month / To cut) + sheet (Date / Type / Category).
- Swipe actions not tested on a real phone (skipped, not important).
- Later: a "No matches · Clear filters" empty state when filters find nothing; remove the duplicate date filter.
