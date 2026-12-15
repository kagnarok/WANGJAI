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

1. **Gradient header (screens 08–14).** For screens 02–07, follow "Registration and login screens" below. Here: `--grad` background, white title centred or left with a back arrow, 9:41 status bar area. The body is a white card with a large top radius that overlaps the header.
2. **Primary button.** Full-width, gradient, white text, weight 600. The design shows a pill shape. `.btn` is currently 14px radius. Move it to a larger radius (about 999px) only for onboarding screens, through `onboarding.css`, so the dense web forms keep their look.
3. **Secondary button.** `.btn.ol` (outlined) or `.btn.ghost` (soft lavender), as for "เข้าสู่ระบบ" and "ย้อนกลับ".
4. **Stepper (screen 02).** See "Registration and login screens" below. That section replaces the older rule (a `--grad` active circle, a green done circle and a 2px `--line` connector).
5. **Hero icon (screens 03–06).** A white circle with a purple line icon on the header, then a 56–64px `.ico` tile in the body. A green check badge (`--ok`) marks success.
6. **OTP and PIN (screens 04–05).** Six equal boxes (about 40×48px, 10px radius, `--line` border, centred 20px digits). PIN dots are filled `--ink` circles of 10px. Add a countdown link in `--p`, such as "ส่งอีกครั้ง (58s)".
7. **Checklist rows (screens 02, 05).** A `.ico` plus text, with a green check or tick (`--ok`) when the item is done.
8. **Face scan (screen 06).** A rounded photo with four white corner brackets, and three small hint icons below in `--soft` tiles.
9. **Dashboard (screen 08).** A `.hello` card with an avatar, a chip "บัญชีเจ้าของข้อมูล" and a `.pb` progress bar ("ความคืบหน้า 65%"). Below it come `.rowl` entries with numbered titles. A bottom tab bar has 4 items, and the active tab uses `--p`.
10. **Section list (screens 09–12).** `.rowl` with a left `.ico`, a title, a count subtitle ("2 รายการ"), and a right chevron. A status chip or check sits at the end.
11. **Forms (screen 13).** A label with a red `*` for required fields, 12px-radius inputs and selects with `--line` borders, and a `.bx.i` hint under the form. The sticky primary button sits at the bottom.
12. **Radio cards (screen 10).** A selected card gets a `--soft` fill and a `--p` filled circle. An unselected card is white with an empty circle.
13. **Recipient cards (screen 13 on the right).** A photo avatar, a name, a relation chip, a `.c-ok` "ยืนยันแล้ว" chip, and a phone line in `--mut`. Add "+ เพิ่มผู้รับรู้" as a `.btn.ghost`. Notification channels are checkboxes in `--p`.
14. **Empty or info illustration (screen 14).** Soft lavender illustration, a centred title, then a numbered `.num` list for steps.
## Welcome screen (screen 01) on mobile
Match `resources/design/screens/screen-01.png`. The whole screen is one full-bleed background. It is not a card on a page.
- **Background.** One vertical gradient behind everything, edge to edge, with no radius, border or shadow: periwinkle blue `#5b8af5` at the top, violet `#8a6ff0` at about 35%, pale lavender `#e9e2fb` at about 70%, and near-white `#f7f5fe` at the bottom. Add these as tokens in `base.css` (for example `--ob-sky`); do not hard-code them in components.
- **Theme.** The welcome screen keeps this light sky in both themes, because the artwork only works on it. Text, icons and buttons on it use light-theme colours. Do not show the dark `--bg` around or under it.
- **No hero card.** Do not wrap logo, title, tagline and tree in a `.hero` box with `--grad` and a 28px radius. Do not use the 135° `--grad` here.
- **Logo.** The white outline heart floats directly on the gradient, about 88px wide, with no tile, background square or `.logo` class. Keep the asset's aspect ratio (87×70); never force it into a square with `object-fit: cover`.
- **Title.** "WANGJAI" in white, weight 700, about 40px, letter-spacing 1px. "วางใจ" in white, weight 500, about 34px, directly below.
- **Tagline.** White, about 17px, centred, on exactly two lines: "วางแผนชีวิต ฝากความตั้งใจ" / "ส่งต่อสิ่งสำคัญให้คนที่ไว้ใจ". Break the lines with a `<br>` or a `max-width` that produces this split. Never let Thai words break inside a word.
- **Tree.** Large, nearly full width (about 90% of the screen), sitting on a soft lavender hill that blends into the background. There must be no white oval, glow or visible rectangle around the tree. If the crop shows a background, fix the asset (make it transparent) instead of covering it with CSS.
- **Feature row.** Three columns on the light lower part of the background. Each has a purple line icon (`--p`, about 30px, stroke only) with no `.ico` tile behind it, then a label in `--ink`, 13px, weight 500, centred on two lines: "บันทึกความประสงค์", "จัดการทรัพย์สิน / และเอกสาร", "ส่งต่อข้อมูล / อย่างปลอดภัย". Icons follow the design: a clipboard with a tick, a document with a heart, and a shield with a lock.
- **Primary button "เริ่มต้นใช้งาน".** Pill (999px radius), full width, 52px high, a horizontal violet gradient (`#8a6dff → #6b4ef0`, not the blue-ending `--grad`), white text weight 600, soft violet shadow `0 6px 16px #6b4ef033`.
- **Secondary button "เข้าสู่ระบบ".** Pill, full width, 52px high, translucent white fill (`#ffffffb3`), 1px `--line` border, `--ink` text weight 600. Not the `.btn.ol` purple outline.
- **Demo-only extras.** The design has no third button. Show "ข้ามไปใช้บัญชีตัวอย่าง (เดโม)" as a small `--p` text link under the buttons, and the prototype note in `--mut` at 11px. Neither may look like a full-width button.
- **Spacing.** Logo starts about 40px below the status bar. Gaps: logo→title 12px, title→tagline 16px, tagline→tree 20px, tree→features 8px, features→buttons 22px, between buttons 12px, bottom padding 24px.
- Put these rules in `onboarding.css` under a welcome-only class (for example `.welcome`), so other onboarding screens and the 860px+ split layout are not affected.
## Registration and login screens (screens 02–07) on mobile
After the welcome screen the style changes. Match `resources/design/screens/screen-02.png`. Each screen is a short gradient header with a white sheet on top of it. Content does not sit directly on the page background.
- **Header.** Full-bleed, no radius on the outside edges, about 170px tall including the status bar. Vertical gradient from periwinkle blue `#5b7ff2` at the top to violet `#8a6ff0`, fading into pale lavender where the sheet starts. Reuse the `--ob-sky` family of tokens from the welcome screen; do not use the 135° `--grad` here.
- **Back button.** A white `←` line icon, top left, with no circle or tile behind it. Keep a 44px touch target and a white `:focus-visible` outline.
- **Title.** White, weight 600, about 24px, centred on the header (for example "ลงทะเบียน"). The back button must not push the title off centre.
- **Sheet.** One card that fills the rest of the screen: `--card` fill, 28px top radius, square bottom, padding 22px 20px 24px, no border, and a soft shadow `0 -2px 12px #4b30b014`. It overlaps the header by about 30px. All screen content lives inside this sheet.
- **Stepper (registration only).** Four 38px circles centred on the top edge of the sheet, so they straddle header and sheet. Connect them with a 6px pale lavender bar (`--soft`) behind the circles. The active step is filled `--p` with a white digit and a white 3px ring. Upcoming steps are white or `--soft` with a `--p` digit and the same white ring. Completed steps are filled `--p` with a white tick, not green. Digits are weight 600, 16px.
- **Section heading.** `--ink`, weight 700, about 20px, left-aligned, 16px below the stepper (for example "ยืนยันตัวตนด้วยบัตรประชาชน").
- **Main illustration.** Centred, full sheet width minus padding, 14px radius, no border or extra frame. The ID card on screen 02 is a pale blue card; use the `id-card` asset as it is.
- **Checklist rows.** A vertical list with 14px gaps, no dividers and no card around each row. Each row is a 40px round `--soft` icon with a `--p` line icon, then a label in `--ink`, 16px, weight 500. When an item is done, replace the icon with a `--ok` tick or add one at the end of the row.
- **Primary button.** Pinned to the bottom of the sheet with `margin-top: auto`. Same pill as the welcome screen: 52px high, violet gradient `#8a6dff → #6b4ef0`, white text weight 600. Secondary actions such as "ย้อนกลับ" use the translucent-white pill from the welcome screen.
- **Forms inside the sheet (screen 02 profile step, login).** Keep the field rules from pattern 11, but inputs sit on the white sheet, so use a `--line` border and no fill.
- **Theme.** In dark mode the header gradient stays the same. The sheet switches to the dark `--card`, and text and icons use their dark values. The stepper ring then uses `--card` instead of white.
- **Structure.** Render the header (back button, title, stepper) in `OnboardingTop` and wrap the step content in a sheet element. Add the classes to `onboarding.css` (for example `.ob-head` and `.ob-sheet`) and remove the `.ob-in` padding on mobile so the header can be full-bleed. The 860px+ split layout keeps its brand panel; there the sheet becomes a normal centred card with an 18px radius and the header shrinks to the title row.

## Checklist before finishing a UI change

- Compare against the matching `screens/screen-NN.png`.
- Check light and dark themes (`:root[data-theme=light|dark]`). The welcome screen must look the same in both.
- For screen 01, put the app and `screen-01.png` side by side at 360px. Check that there is no hero card, no logo tile, no glow around the tree, no icon tiles and no purple-outline button.
- For screens 02–07, check that the gradient header is full-bleed, that the white sheet overlaps it with a 28px top radius, that the stepper sits on the sheet edge, and that the primary button is pinned to the bottom.
- Check the layout at 360px wide and at 640px or wider (container query).
- Run `npm run typecheck` and `npm run lint`.
