# AI and Plans

## Plans

| Plan | AI source | Gets |
| --- | --- | --- |
| `free` | none — regex parser + rule-based tags | SMS capture, bars, bills, threshold alerts |
| `byok` | user's own OpenRouter key (encrypted at rest) | all AI features; OpenRouter bills the user |
| `sub` | our server key | all AI features, capped at 50 chat questions / month |

POC: the plan picker and key field work in the UI, but payment is fake (below).

### Fake payment (POC, Phase 5)

No real payment provider, no card data stored or sent anywhere. It only simulates the flow so the demo feels real.

- **Free → sub:** Plans screen → "Subscribe" → payment bottom sheet (side panel on desktop): price (e.g. 99 EGP / month), a demo card form (number, expiry, CVC — prefilled with a test card like `4242 4242 4242 4242`, clearly labeled "Demo — no real charge"), sticky "Pay" button.
- **Pay:** ~1.5s loading state, then success screen (check icon, "You're on Subscription", renewal date = today + 1 month) → plan saved to `user.plan = 'sub'` through the mock API (`ME.UPDATE`), with a toast.
- **Simulate failure:** a "Simulate declined card" toggle (or test card `4000 0000 0000 0002`) shows the error state with "Try again", so both paths can be demoed.
- **Cancel:** Plans → "Cancel subscription" → confirm sheet → back to `free`; AI features turn off.
- **Validation:** Zod checks format only (16 digits, MM/YY in the future, 3 digits). Never call a card network, never persist the card fields (keep them in form state only).
- **byok** needs no payment: just the key field (see Key security).

## Model routing

Model names are config, never hard-coded:

```bash
# .env
OPENROUTER_API_KEY=
OPENROUTER_BASE_URL=https://openrouter.ai/api/v1
AI_MODEL_TAGGER=        # cheap + fast: runs on every SMS
AI_MODEL_ADVISOR=       # mid-price: tip, month summary, chat
AI_SUB_CHAT_CAP=50
KEY_ENCRYPTION_SECRET=  # 32 bytes, for AES-256-GCM of user keys
```

| Task | Model env | Runs |
| --- | --- | --- |
| Parse + tag SMS | `AI_MODEL_TAGGER` | every SMS (batch up to 10) |
| Tip of the day | `AI_MODEL_ADVISOR` | once a day |
| Month summary | `AI_MODEL_ADVISOR` | once a month |
| Advisor chat | `AI_MODEL_ADVISOR` | per question, counts toward cap |

Use OpenRouter free models during development. Never use top-tier models for routine work.

**Rough cost target:** about $0.10 per user per month (150 SMS + 20 chat questions). Log token usage per call in dev so this can be checked.

## Where AI runs (POC is front-end only)

Phases 1–2 have **no backend**: SMS go through `fetcher` → `lib/mock-api` → `lib/sms/regex-parser.ts` + `rule-tagger.ts` in the browser.

AI needs a secret key (`OPENROUTER_API_KEY` for `sub`), and a secret can never ship to the browser. So Phase 3 adds **exactly one thin server piece**: an AI proxy (a Next.js Route Handler, e.g. `app/api/ai/[task]/route.ts`) that holds the key, calls OpenRouter, validates with Zod and returns JSON. It stores nothing — data stays in the browser. Confirm this with the user before Phase 3; if they want zero server code, AI stays sample-only.

```
client → fetcher → lib/mock-api (SMS.PARSE) → user's plan?
       → free:        lib/sms/regex-parser.ts + rule-tagger.ts (browser)
       → byok | sub:  AI proxy (server, holds key) → OpenRouter → Zod validate
                      → invalid twice → regex fallback → save to localStorage
```

Server-side AI files (`lib/ai/openrouter.ts`, anything that touches the key) must start with `import 'server-only'`.

## Tagger contract

Input to the model: the SMS body + a short context object:

```json
{
  "sms": "تم خصم 450.00 جم من بطاقتكم ...طلبات 27/11",
  "context": {
    "categoryAvg30d": { "Food delivery": 210, "Groceries": 900 },
    "merchantCountThisWeek": { "Talabat": 3 },
    "knownBills": ["WE Internet", "Electricity"]
  }
}
```

Output — strict JSON, validated with Zod in `lib/ai/schemas.ts`:

```json
{
  "is_transaction": true,
  "amount_egp": 450,
  "direction": "debit",
  "merchant": "Talabat",
  "channel": "card",
  "category": "Food delivery",
  "bucket": "wants",
  "cost_tag": "expensive",
  "need_tag": "optional",
  "action_tag": "cut",
  "reason": "4th delivery order this week",
  "is_recurring": false
}
```

Rules:

- OTP, ads, and balance-only SMS → `{"is_transaction": false}` and are dropped.
- Invalid JSON → retry once → fall back to `regex-parser.ts` + `rule-tagger.ts`.
- `reason` ≤ 60 characters, in the user's locale.

## Usage cap and meter

- The AI proxy checks `aiCallsThisMonth < AI_SUB_CHAT_CAP` before chat calls on `sub`; returns 429 with a friendly message when over.
- Reset on the 1st of the month.
- Show the meter in Settings and in the chat header.

## Key security

POC note: with no database, a BYOK key would live in the browser. In Phase 5 decide with the user: keep it in memory only for the session (simplest), or encrypt it with a passphrase before `localStorage`. Our own `sub` key only ever lives on the AI proxy.


- Encrypt user keys with AES-256-GCM before saving; store only ciphertext + iv + tag.
- After saving, show only `sk-or-…last4`. Offer "Remove key".
- Never send our key or the user's key to the browser.
