---
inclusion: fileMatch
fileMatchPattern: "src/**/*.{ts,tsx,css}"
---

# WANGJAI design asset usage

Use the separated assets from `resources/design/vector-screens/assets/manifest.json`. Do not crop or display any full-screen design screenshot in application UI.

## Runtime image paths

The app-ready copies are in `public/images/wangjai/`. Reference them from the site root:

| Purpose | Runtime path | Screen |
|---|---|---|
| Face registration photo | `/images/wangjai/face-registration.png` | 06 |
| Owner avatar | `/images/wangjai/avatar-owner.png` | 08 and desktop sidebar |
| First contact avatar | `/images/wangjai/avatar-contact-1.png` | 13 |
| Second contact avatar | `/images/wangjai/avatar-contact-2.png` | 13 |
| Brand heart | `/images/wangjai/illustrations/brand-heart.svg` | Brand/sidebar |
| Tree and family | `/images/wangjai/illustrations/tree-family.svg` | 01 |
| ID card | `/images/wangjai/illustrations/id-card.svg` | 02 |
| OTP phone | `/images/wangjai/illustrations/otp-phone.svg` | 04 |
| Success check | `/images/wangjai/illustrations/success-check.svg` | 03 and 07 |
| Folder and lock | `/images/wangjai/illustrations/folder-lock.svg` | 14 |

### Mobile design crops (in use)

The app currently renders crops from `resources/design/wangjai_mobile_assets/` instead of the SVG illustrations above. Copies live in `public/images/wangjai/mobile/` and are registered in `src/config/design-assets.ts`. Render them with `Art`, `BrandLogo` or `Avatar` from `src/components/ui/Art.tsx`. `otp-phone`, `pin-lock`, `success-check` and `id-card` have their white background made transparent. `folder-lock` is the screen-14 crop without its caption. `logo-heart-white.png` (`ART.logoClear`) is the screen-01 heart with its blue tile removed; use it on the welcome sky. `logo-heart.png` keeps the tile for the `.logo` brand mark.

## Image rules

- Use only the asset that represents the intended subject. Never use `03-mobile-ui-screens.png` or `screens/screen-NN.png` as an application image.
- Do not simulate a crop with `object-position` against a full-screen screenshot. The files above are already cropped.
- Use an image element/component with explicit width and height to avoid layout shift.
- Portraits use `object-fit: cover`. Preserve their aspect ratio and crop them with the container's border radius.
- Write useful Thai alt text for content images. Use empty alt text for purely decorative illustrations.
- Keep labels, headings, statuses and button text as live HTML text. Never bake application copy into a PNG.
- Do not recolour or distort portrait assets. SVG illustrations may inherit layout sizing, but preserve their viewBox and aspect ratio.

## Buttons are separate components

Standalone button SVGs in `resources/design/vector-screens/assets/buttons/` are visual references for Figma, Illustrator and design review only.

- In application code, create an actual `<button>` or link and reuse `.btn`, `.btn.ol`, `.btn.ghost`, `.btn.sm` and `.btn.w` from `src/styles/components.css`.
- Never use a button SVG or a cropped screenshot as an interactive button. Image buttons lose keyboard behavior, focus states, dynamic labels and accessibility semantics.
- Primary buttons use `--grad`, white text, weight 600 and a pill radius on onboarding screens.
- Secondary buttons use the white outlined or soft-lavender variants.
- Keep a minimum 44px touch target and a visible `:focus-visible` outline.

## Editable vector organization

The 28 generated screen SVGs group selectable elements explicitly:

- Photos: `data-component="image"`
- Primary and secondary actions: `data-component="button"`
- List actions: `data-component="row-button"`
- Bottom navigation: `data-component="navigation-button"`

When editing a screen in Figma, Illustrator or Inkscape, select these groups rather than flattening the whole screen. Keep image, button, text and background groups separate on export.

## Source and public copies

- Editable source images: `resources/design/vector-screens/assets/images/`
- Editable vector illustrations: `resources/design/vector-screens/assets/illustrations/`
- Button design references: `resources/design/vector-screens/assets/buttons/`
- Application copies: `public/images/wangjai/`

If a source asset changes, update its matching public copy. Keep the filenames and manifest paths stable so application imports do not break.
