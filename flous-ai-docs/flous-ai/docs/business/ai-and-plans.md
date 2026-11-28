# AI and Plans

## Plans

| Plan | AI source | Gets |
| --- | --- | --- |
| `free` | none — regex parser + rule-based tags | SMS capture, bars, bills, threshold alerts |
| `byok` | user's own OpenRouter key (encrypted at rest) | all AI features; OpenRouter bills the user |
| `sub` | our server key | all AI features, capped at 50 chat questions / month |

POC: the plan picker and key field work in the UI, but payment is a fake confirm screen.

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

## Flow

```
client → POST /api/sms/parse → lib/ai/router.ts picks key (byok | sub | none)
       → none: lib/sms/regex-parser.ts
       → key:  lib/ai/openrouter.ts (server only) → Zod validate → save
```

`lib/ai/` files must start with `import 'server-only'`.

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

- Server checks `aiCallsThisMonth < AI_SUB_CHAT_CAP` before chat calls on `sub`; returns 429 with a friendly message when over.
- Reset on the 1st of the month.
- Show the meter in Settings and in the chat header.

## Key security

- Encrypt user keys with AES-256-GCM before saving; store only ciphertext + iv + tag.
- After saving, show only `sk-or-…last4`. Offer "Remove key".
- Never send our key or the user's key to the browser.
