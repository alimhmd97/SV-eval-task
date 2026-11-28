# Feature test checklists

One file per feature. Use them to test the app, then we talk it over and fix things together.

## How we use these files

1. You open a feature file and test each box in the app.
2. Tick a box (`- [x]`) when it works. If it doesn't, leave it open and write what you saw under **Review notes**.
3. We discuss the notes and fix what's needed.
4. When we both agree the feature is finished, I set its **Status** to `✅ Done`, here and in its file.

**Status values:** `⬜ Not tested` · `🔍 In review` · `🔧 Needs fixes` · `✅ Done` · `🚫 Not built`

## Features

| # | Feature | File | Status |
| --- | --- | --- | --- |
| 1 | Onboarding | [01-onboarding.md](01-onboarding.md) | ✅ Done |
| 2 | App shell, language and theme | [02-app-shell.md](02-app-shell.md) | ✅ Done |
| 3 | Add SMS and tagging | [03-add-sms.md](03-add-sms.md) | ⬜ Not tested |
| 4 | Home | [04-home.md](04-home.md) | ⬜ Not tested |
| 5 | Activity | [05-activity.md](05-activity.md) | ⬜ Not tested |
| 6 | Goals, budgets and bills | [06-goals.md](06-goals.md) | ⬜ Not tested |
| 7 | Insights | [07-insights.md](07-insights.md) | ⬜ Not tested |
| 8 | Notifications (banner, inbox, simulator) | [08-notifications.md](08-notifications.md) | ⬜ Not tested |
| 9 | Advisor chat | [09-advisor.md](09-advisor.md) | ⬜ Not tested |
| 10 | Plans and AI keys | [10-plans.md](10-plans.md) | 🚫 Not built (UI) |
| 11 | More and Settings | [11-more-settings.md](11-more-settings.md) | ⬜ Not tested |

## Checks for every feature

These apply to every screen. They aren't repeated in each file. Note any problem under that feature's **Review notes**.

- Phone sizes: 390×844 (iPhone) and 360×800 (Android) in the browser dev tools.
- Desktop (≥ 1024px): sidebar, centered content, sheets open as side panels.
- English and Arabic: Arabic is right-to-left, with no English text left over and nothing cut off.
- Light and dark theme (it follows the device setting).
- Loading, empty and error states look right.
- The layout doesn't jump when the keyboard opens on a form.

## Before you start

- **Fresh data:** the stored data format changed, so the first load wipes old browser data and starts onboarding again. To reset at any time, go to More → Settings → Reset demo data.
- **No AI key yet:** there's no `.env` with `OPENROUTER_API_KEY` and the model names, so every AI feature uses the rule-based answers built from your numbers. Copy `.env.example` to `.env` and fill it in to test the real AI.
- **Run:** `bun dev`, then open http://localhost:3000.
