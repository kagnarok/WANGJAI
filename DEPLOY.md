# Deploy WANGJAI (Firebase Hosting)

The app is a Next.js static export. It runs entirely in the browser: no server, no database, no API keys. All data is fictional and lives in each visitor's browser.

## Deploy

Requirements: Node.js 20.9 or later, Firebase CLI, and access to the Firebase project `wangjai-prototype` (`.firebaserc`).

```bash
firebase login
firebase deploy --only hosting
```

`firebase.json` runs `npm ci` and `npm run build` before uploading (`predeploy`), then uploads `out/`. Nothing else needs to be built by hand.

To build and check locally without deploying:

```bash
npm ci
npm run build                                                  # writes out/
npx firebase-tools emulators:start --only hosting --project demo-wangjai
```

## What changed from the previous deploy

- The site was `resources/prototype/index.html` (a single-file prototype). That folder is removed. The site is now the Next.js app in `src/`, with images from `public/images/`.
- `/` redirects to `/owner/welcome`.
- Pages are served without `.html` (`cleanUrls`). Unknown paths return `404.html`.
- Pages with a runtime id use a query string:
  - `/owner/contacts/edit?id=<contactId>` (was `/owner/contacts/<id>`)
  - `/admin/requests/view?id=<requestId>` (was `/admin/requests/<id>`)

## Test hook

`.env.production` sets `NEXT_PUBLIC_WANGJAI_SIM=1`, so the deployed demo includes `window.__wangjai`, a hook that lets automated tests force simulator results (DOPA, face check, SMS failure) and read the demo data. It only touches the visitor's own in-browser demo data.

- To ship without it, set `NEXT_PUBLIC_WANGJAI_SIM=0` in `.env.production` and deploy again.
- It must be off before the app ever holds real personal data.

## Check after deploy

With the hook on, run the requirement tests against the live site:

```bash
npm ci
npm run test:mcp -- --base https://wangjai-prototype.web.app
```

The tests drive Chrome and an iPhone (WebKit) emulation through the Playwright MCP server and need Google Chrome installed. See `tests/mcp/README.md`. Without the hook, open the site and check that `/owner/welcome` shows the welcome screen with the logo and tree images.
