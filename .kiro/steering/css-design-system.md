---
inclusion: fileMatch
fileMatchPattern: "src/**/*.{css,tsx}"
---

# WANGJAI CSS design system

Source of truth for visuals: editable SVG screens in `resources/design/vector-screens/mobile/` and `resources/design/vector-screens/desktop/`. Use separated runtime assets according to `.kiro/steering/design-assets.md` and `resources/design/vector-screens/assets/manifest.json`; do not embed the full `03-mobile-ui-screens.png` or `screens/screen-NN.png` in application UI. Styles live in `src/styles/*.css` (`base`, `components`, `forms`, `onboarding`, `shell`, `overlays`, `demo-bar`). Extend these files. Do not add a CSS framework or inline colours.

## Rules

- Use the CSS variables from `base.css :root`. Never hard-code hex values in components. Dark mode works through `light-dark()`, so new colours need both values.
- Reuse existing classes before adding new ones: `.card`, `.btn` (`.ol`, `.ghost`, `.red`, `.sm`, `.w`), `.chip` (`.c-ok/.c-warn/.c-bad/.c-blue/.c-p`), `.bx` (`.i/.w/.e/.o`), `.rowl`, `.ico`, `.num`, `.av`, `.pb`, `.tl`, `.vrow`, `.hello`.
- Mobile first. Switch to the web layout with `@container app (min-width:640px)`, not viewport media queries.
- Keep short class names and one-line rules, as in the current files.
- Every interactive element needs a `:focus-visible` outline and a minimum 44px touch target (`.btn` min-height is 46px).
- Respect `prefers-reduced-motion` (already global in `base.css`).
- Thai text only: font is `var(--font-plex)` (IBM Plex Sans Thai) with `Noto Sans Thai` fallback. Line-height 1.55 for body, 1.25 for headings, so Thai tone marks are not clipped.

## Tokens (from the screens)

| Role | Variable | Light value | Where it shows in the screens |
|---|---|---|---|
| Page background | `--bg` | `#f4f2fd` | Lavender ground behind cards |
| Card | `--card` | `#fff` | White rounded sheets |
| Text | `--ink` / `--mut` | `#1d1a38` / `#6b6891` | Titles / helper text |
| Border | `--line` | `#e5e0f8` | Card and field outlines |
| Soft fill | `--soft` | `#efebff` | Icon tiles, inactive steps, progress track |
| Primary | `--p`, `--p2` | `#6b4ef0`, `#8a6dff` | Buttons, links, active step |
| Secondary | `--b` | `#4a86f0` | Gradient end, info |
| Header and CTA gradient | `--grad` | `#7a57f7 → #6b4ef0 → #4f8cf2` | Screen headers, primary buttons, progress bar |
| Success | `--ok` / `--okb` | `#15803d` / `#e7f7ec` | "ยืนยันแล้ว", DOPA passed, check badge |
| Warning | `--warn` / `--warnb` | `#b45309` / `#fdf3e2` | Face-verification (FR) notice |
| Error | `--bad` / `--badb` | `#c62828` / `#fdeaea` | Validation errors |
| Info | `--blue` / `--blueb` | `#1d5fd1` / `#e6efff` | Bank note box |

## Shape and spacing

- Card radius 18px, padding 16px. Field and row radius 12–14px. Chips are fully rounded.
- Spacing steps: 8, 12, 14, 22px. Use `.stk` (gap 12px) for vertical stacks.
- Shadow is subtle: `0 1px 3px #4b30b00d`. Do not add heavy drop shadows.

## Screen patterns

1. **Gradient header (screens 02–14).** `--grad` background, white title centred or left with a back arrow, 9:41 status bar area. The body is a white card with a large top radius that overlaps the header.
2. **Primary button.** Full-width, gradient, white text, weight 600. The design shows a pill shape. `.btn` is currently 14px radius. Move it to a larger radius (about 999px) only for onboarding screens, through `onboarding.css`, so the dense web forms keep their look.
3. **Secondary button.** `.btn.ol` (outlined) or `.btn.ghost` (soft lavender), as for "เข้าสู่ระบบ" and "ย้อนกลับ".
4. **Stepper (screen 02).** Four `.num` circles. Active uses `--grad`, others `--soft`. Connect them with a 2px `--line` line, as in `.tl`.
5. **Hero icon (screens 03–06).** A white circle with a purple line icon on the header, then a 56–64px `.ico` tile in the body. A green check badge (`--ok`) marks success.
6. **OTP and PIN (screens 04–05).** Six equal boxes (about 40×48px, 10px radius, `--line` border, centred 20px digits). PIN dots are filled `--ink` circles of 10px. Add a countdown link in `--p`, such as "ส่งอีกครั้ง (58s)".
7. **Checklist rows (screens 02, 05).** A `.ico` plus text, with a green check or tick (`--ok`) when the item is done.
8. **Face scan (screen 06).** A rounded photo with four white corner brackets, and three small hint icons below in `--soft` tiles.
9. **Dashboard (screen 08).** A `.hello` card with an avatar, a chip "บัญชีเจ้าของข้อมูล" and a `.pb` progress bar ("ความคืบหน้า 65%"). Below it come `.rowl` entries with numbered titles. A bottom tab bar has 4 items, and the active tab uses `--p`.
10. **Section list (screens 09–12).** `.rowl` with a left `.ico`, a title, a count subtitle ("2 รายการ"), and a right chevron. A status chip or check sits at the end.
11. **Forms (screen 13).** A label with a red `*` for required fields, 12px-radius inputs and selects with `--line` borders, and a `.bx.i` hint under the form. The sticky primary button sits at the bottom.
12. **Radio cards (screen 10).** A selected card gets a `--soft` fill and a `--p` filled circle. An unselected card is white with an empty circle.
13. **Recipient cards (screen 13 on the right).** A photo avatar, a name, a relation chip, a `.c-ok` "ยืนยันแล้ว" chip, and a phone line in `--mut`. Add "+ เพิ่มผู้รับรู้" as a `.btn.ghost`. Notification channels are checkboxes in `--p`.
14. **Empty or info illustration (screens 01, 14).** Soft lavender illustration, a centred title, then a numbered `.num` list for steps.

## Checklist before finishing a UI change

- Compare against the matching `screens/screen-NN.png`.
- Check light and dark themes (`:root[data-theme=light|dark]`).
- Check the layout at 360px wide and at 640px or wider (container query).
- Run `npm run typecheck` and `npm run lint`.
