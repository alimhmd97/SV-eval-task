# 3. Add SMS and tagging

**Status:** ⬜ Not tested
**Where:** the "Add SMS" button on Home or Activity
**Code:** `components/sheets/add-sms/`, `lib/sms/`, `lib/mock-api/ingest.ts`, `lib/ai/`

## Test checklist

### Paste
- [x] Pasting one English bank SMS (e.g. `Your CIB card was charged EGP 450.00 at TALABAT`) adds 1 transaction with the right amount, merchant and category.
- [x] Pasting an Arabic SMS also works. (n/a — Arabic hidden for now)
- [ ] An empty field shows the validation message.
- [ ] An OTP, ad or balance SMS is counted as "ignored", not added.

### Import list and JSON file
- [x] Several SMS separated by an empty line are all imported, and the result shows "N added · M ignored".
- [ ] Importing a JSON file works, and a bad file shows a clear error.

### Simulate
- [ ] "Simulate incoming SMS" adds a random realistic transaction.

### Result and tagging
- [x] The result says "Tagged by smart rules" (no AI key) or "Tagged by AI" (AI plan with a key).
- [x] When AI fails on some messages, the note "AI couldn't tag some messages — smart rules were used" appears.
- [x] A big payment or a budget crossing shows a notification banner after the import.
- [x] A bill paid in 2 months in a row shows a "Looks like a monthly bill" suggestion (Add as bill / Not a bill).

## Review notes

_(write what you see here)_
