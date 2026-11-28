# Mobile UX — it must feel like a native app

The user should forget they are in a browser. Design for a 390×844 phone first. **Below 1024px it is the mobile app** (everything in this doc). **From 1024px (`lg:`) it becomes a normal web layout** — see [Desktop](#desktop--1024px-lg) at the end. Same screens, same components; only the shell changes, with CSS `lg:` classes (no separate desktop pages).

## Never (mobile, < lg)

- `<table>`, data grids, or horizontal scrolling lists of columns
- centered modal dialogs for forms or details (use bottom sheets)
- hover-only actions or tooltips that only work with a mouse
- top navigation bars with many links, sidebars, breadcrumbs
- tiny tap targets, text under 14px for content
- page reloads or white flashes between tabs
- full-width "Submit" buttons buried at the bottom of long forms

## App shell

```
┌──────────────────────────┐ ← safe-area-inset-top
│ App bar: title · actions │   56px, sticky, blurs on scroll
├──────────────────────────┤
│                          │
│   Scrollable content     │   only this area scrolls
│                          │
│                    (+)   │ ← FAB 56px, above tabs, end side
├──────────────────────────┤
│ Home Activity Insights … │   bottom tabs 64px + safe-area-inset-bottom
└──────────────────────────┘
```

- `app/(app)/layout.tsx` renders `<AppShell>`: `h-dvh flex flex-col`, content `flex-1 overflow-y-auto overscroll-contain`.
- Viewport: `width=device-width, initial-scale=1, viewport-fit=cover`; theme-color meta; add a web manifest so "Add to Home Screen" opens full-screen.
- Use `env(safe-area-inset-*)` paddings (`pt-[env(safe-area-inset-top)]`, `pb-[env(safe-area-inset-bottom)]`).
- Bottom tabs: icon + short label, active tab filled icon + accent color, tap target ≥ 48px. Tapping the active tab scrolls to top.
- Full-screen flows (onboarding, advisor chat, a long form) hide the tab bar and show a back arrow in the app bar.

## Patterns to use instead of web patterns

| Web habit | Use instead |
| --- | --- |
| Table of rows | Card list (`lists-and-cards.md`); a real table only on desktop (≥ lg) |
| Modal dialog | Bottom sheet (`vaul` Drawer) with drag handle, snap points |
| Dropdown `<select>` | Bottom sheet with a tappable option list, or segmented control for ≤ 4 options |
| Confirm dialog | Bottom sheet with a red primary action + Cancel |
| Filters sidebar | Filter chips row + "Filters" bottom sheet |
| Row action menu | Swipe actions on the card + long-press sheet |
| Pagination buttons | Infinite scroll with a skeleton footer |
| Hover tooltip | Info icon → tooltip on tap / long-press, or a small sheet |
| Toast at bottom | `sonner` toast at **top-center**, above the app bar, so it doesn't hide the tabs |
| Date range picker | Preset chips (This month, Last month, 3 months) + custom in a sheet |

## Touch and feel

- Tap targets ≥ 44×44px; 8px minimum gap between targets.
- Press feedback on every tappable card/button: `active:scale-[0.98] active:bg-muted transition`.
- Remove the gray tap flash: `-webkit-tap-highlight-color: transparent` globally.
- `touch-action: manipulation` to avoid the double-tap zoom delay.
- Pull-to-refresh on Home and Activity (refetches the query).
- Page transitions with `framer-motion`: push from end side when going deeper, fade between tabs. Respect `prefers-reduced-motion`.
- Optional haptics: `navigator.vibrate?.(10)` on important confirms (guarded, Android only).

## Forms on mobile

- One column always. Label above the field.
- Inputs ≥ 16px font (prevents iOS zoom on focus), height 48px.
- Right keyboard: `inputMode="decimal"` for money, `inputMode="numeric"` for days, `type="email"` etc. `enterKeyHint="next"` / `"done"`.
- Amount fields show `EGP` as an addon and format with thousands separators on blur.
- **Sticky bottom action bar** for the primary button, above the keyboard and safe area. Long forms are split into steps.
- Never let the keyboard cover the focused field: use `h-dvh`, and `scrollIntoView({ block: 'center' })` on focus.

## States (every screen and list)

- **Loading:** skeletons shaped like the real cards — no spinners in the middle of the page.
- **Empty:** illustration/icon, one sentence, one primary action ("Add your first SMS").
- **Error:** short message + "Try again" button; keep stale data visible if we have it.
- **Offline:** small top banner "You're offline — showing saved data".

## Typography and color

- System font stack (`-apple-system, Roboto, "Segoe UI", "Noto Sans Arabic"`); Arabic uses a proper Arabic font (e.g. IBM Plex Sans Arabic or Cairo).
- Body 15–16px, secondary 13–14px, big numbers (balances) 28–34px semibold with `tabular-nums`.
- Money colors: debit uses normal text, credit green; tag colors: Cut red, Review amber, Keep green. Never rely on color alone — always show the word.
- Dark mode via `next-themes`, following the system.

## RTL

- `dir` on `<html>` from the locale. Use logical utilities only: `ms-*`, `me-*`, `ps-*`, `pe-*`, `start-*`, `end-*`, `text-start`.
- Directional icons (back arrow, chevrons) flip with `rtl:rotate-180`.
- Numbers and amounts: keep Western digits by default; show the currency after the number in both languages ("450 EGP" / "450 ج.م").

## Desktop fallback

On ≥ 768px: same phone column centered, rounded corners and a soft shadow, like a device preview. No separate desktop layout in the POC.

## Check before done

Test at 390×844 and 360×800 in Chrome device mode, in English and Arabic, light and dark. Open a form and confirm the keyboard does not cover the button.

## Desktop (≥ 1024px, `lg:`)

On a wide screen, show a normal web app instead of a stretched phone:

| Mobile (< lg) | Desktop (≥ lg) |
| --- | --- |
| Bottom tabs (`BottomTabs`, `lg:hidden`) | Sidebar on the start side (`SideNav`, `hidden lg:flex`): logo, **Add SMS** button, nav links incl. Advisor |
| Full-width content | Content centered at `max-w-3xl` (`Screen`, `AppBar`, subheader) |
| Bottom sheet with drag handle | Same `BottomSheet`, opens as a **side panel on the end side** (vaul `direction` right/left) with a close (X) button |
| FAB `end-4 bottom-4` | FAB `lg:end-8 lg:bottom-8` |
| Onboarding full screen | Onboarding in a centered card (`PhoneFrame`, `md:`) |

- Nav items live once in `components/shell/nav-items.ts`; both navs read them.
- Layout switches with CSS (`lg:`) so there is no flash on load. Use `useIsDesktop()` (`hooks/use-is-desktop.ts`) only when JS must know (e.g. vaul `direction`). Its breakpoint must stay equal to Tailwind `lg`.
- Hover states are fine on desktop (`hover:bg-muted`), but never the only way to reach an action.
- **Data lists may become a real `<table>` on desktop** (e.g. Activity: Date · Merchant · Category · Tags · Amount · actions). Build it from `components/ui/table.tsx` (shadcn primitives, edge-admin look: rounded bordered box, bordered header columns), pass `wide` to `Screen` for a `lg:max-w-6xl` column, and switch with `useIsDesktop()`; mobile keeps the card list. Row click opens the same detail panel; edit/delete are visible buttons in the row (not hover-only). Same loading, empty and error states as the card list.
