# 3. Add SMS and tagging

**Status:** ⬜ Not tested
**Where:** the "Add SMS" button on Home or Activity
**Code:** `components/sheets/add-sms/`, `lib/sms/`, `lib/mock-api/ingest.ts`, `lib/ai/`

## Test checklist

### Paste
- [ ] Pasting one English bank SMS (e.g. `Your CIB card was charged EGP 450.00 at TALABAT`) adds 1 transaction with the right amount, merchant and category.
- [ ] Pasting an Arabic SMS also works.
- [ ] An empty field shows the validation message.
- [ ] An OTP, ad or balance SMS is counted as "ignored", not added.

### Import list and JSON file
- [ ] Several SMS separated by an empty line are all imported, and the result shows "N added · M ignored".
- [ ] Importing a JSON file works, and a bad file shows a clear error.

### Simulate
- [ ] "Simulate incoming SMS" adds a random realistic transaction.

### Result and tagging
- [ ] The result says "Tagged by smart rules" (no AI key) or "Tagged by AI" (AI plan with a key).
- [ ] When AI fails on some messages, the note "AI couldn't tag some messages — smart rules were used" appears.
- [ ] A big payment or a budget crossing shows a notification banner after the import.
- [ ] A bill paid in 2 months in a row is auto-detected and shows on Goals → Bills with an "Auto-detected" badge.

## Review notes

_(write what you see here)_
