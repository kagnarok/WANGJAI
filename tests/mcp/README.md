# WANGJAI requirement tests (Playwright MCP)

End-to-end tests that drive the app through the Playwright MCP server, the same server and version (`@playwright/mcp@0.0.87`) as in `.kiro/settings/mcp.json`. Each test maps to a requirement ID from `resources/requirements/`.

These files are not part of the app. `tsconfig.json` has `allowJs: false`, Next.js only bundles what `src/app` imports, and Firebase Hosting serves the static export in `out/` (see DEPLOY.md). Nothing here is built or deployed.

## Run

```bash
npm run dev                       # the tests need window.__wangjai, which dev mode installs
npm run test:mcp                  # desktop-chrome + iphone
npm run test:mcp -- --device android,ipad
npm run test:mcp -- --only CT-,LG-03
npm run test:mcp -- --base https://wangjai-app.web.app   # deployed app (hook enabled by .env.production)
npm run test:mcp -- --headed      # watch the browser
```

Devices: `desktop-chrome`, `desktop-edge`, `desktop-firefox`, `desktop-safari`, `iphone`, `ipad`, `android`. Firefox does not launch on this machine yet (see the main README).

Output goes to `tests/mcp/.output/` (git-ignored): a JSON report per run and a screenshot of every failed test.

## Coverage

| File | Area | Requirements |
|---|---|---|
| `01-onboarding` | Registration, DOPA, OTP, PIN, Face Enrollment | FR-AUTH-01, 03, 04, 05, FR-SEC-01 |
| `02-save-face` | Face before save, 3 attempts, MFA and manual fallbacks | AC-01, AC-02, FR-SEC-02..05 |
| `03-notifications` | Push + SMS to active contacts, failed SMS and retry, neutral text | FR-NOTI-01, 02, NFR-NOTI-01, business rule 5 |
| `04-contacts` | ID format, duplicates, ID Mapping with OTP, re-pair after ID change, revoke | FR-CONTACT-07..10 |
| `05-access-rights` | What a contact sees before and after approval, owner disclosure settings | CHANGES.md §3, AC-08 |
| `06-legacy-request` | Death certificate upload, admin approve / more info / reject | CHANGES.md §3, business rule 7 |
| `07-ai-extraction` | Mock document extraction, PIN in photo, duplicates, unreadable files | ai-features.md feature 1 |

Not covered: ID card camera scan (needs a camera), AI fraud check and Dead Man's Switch (not built yet).

## Writing a test

```js
{
  id: 'XX-01',
  req: 'FR-...',
  title: 'สิ่งที่ทดสอบ',
  run: async (page, h) => {
    await h.sim('signIn');                 // window.__wangjai command
    await h.go('/owner/my-life/personal'); // client-side navigation
    await h.click('บันทึก', true);
    await h.face('pass');                  // force the face check result
    h.ok((await h.lastAudit('edit')).includes('ข้อมูลส่วนตัว'), 'saved');
  },
}
```

`run` is converted to a string and runs inside the MCP server (`browser_run_code_unsafe`). It can only use `page` (a Playwright `Page`), `h` (see `lib/helpers.mjs`) and literals. It cannot use imports or variables from the spec file. Each test starts from a fresh page load, which resets the demo data.
