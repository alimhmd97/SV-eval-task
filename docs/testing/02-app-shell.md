# 2. App shell, language and theme

**Status:** ✅ Done
**Where:** every screen
**Code:** `components/shell/`

## Test checklist

- [x] Phone: the bottom tab bar shows Home, Activity, Goals, Insights and More, and the current tab is highlighted.
- [x] Phone: the top bar and tab bar respect the safe areas (notch and home bar).
- [x] Desktop (≥ 1024px): the sidebar replaces the tab bar and the content is centered.
- [x] Switching tabs plays a smooth page transition without flicker.
- [x] Every tap target is at least 44px, and nothing needs hover to work.
- [x] Switching the language to Arabic flips the whole layout right-to-left, including icons and arrows.
- [x] The language choice survives a reload (it's stored in a cookie).
- [x] Dark mode follows the device setting, and all text stays readable.
- [x] Demo tools at the bottom of the sidebar (Notification Simulator, Restart app) only show when `NEXT_PUBLIC_DEMO_MODE=true`. (The floating demo button was removed.)

## Review notes

_(write what you see here)_
