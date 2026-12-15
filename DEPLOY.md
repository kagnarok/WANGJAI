# Deploy WANGJAI (Firebase Hosting)

Notes for the deploy team. The hosting setup (`firebase.json`, `.firebaserc`, `npm run build:static`) is the one in commit `8f72c27`; this file only describes it.

## Sites

`firebase.json` has two hosting targets in project `wangjai-prototype`:

| Target | Site | URL | Serves |
|---|---|---|---|
| `app` | `wangjai-app` | https://wangjai-app.web.app | The Next.js app in `src/` (static export in `out/`, images from `public/images/`) |
| `prototype` | `wangjai-prototype` | https://wangjai-prototype.web.app | The old single-file prototype `resources/prototype/index.html` |

The app is a static export. It runs entirely in the browser: no server, no database, no API keys. All data is fictional and lives in each visitor's browser.

## Deploy

Requirements: Node.js 20.9 or later, Firebase CLI, access to project `wangjai-prototype`, and `npm ci` run once.

```bash
firebase login
firebase deploy --only hosting:app        # the app; predeploy runs the static build
firebase deploy --only hosting:prototype  # the old prototype, if still needed
```

The `app` target's `predeploy` runs `STATIC_EXPORT=1 next build`, which writes `out/`. To build and check locally without deploying:

```bash
npm run build:static
npx firebase-tools emulators:start --only hosting --project demo-wangjai
```

The `predeploy` command uses POSIX shell syntax (`VAR=1 cmd`). On Windows, deploy from WSL or Git Bash.

## URLs with a runtime id

- `/owner/contacts/edit?id=<contactId>`
- `/admin/requests/review?id=<requestId>`

## Test hook

`.env.production` sets `NEXT_PUBLIC_WANGJAI_SIM=1`, so production builds include `window.__wangjai`. Automated tests use it to force simulator results (DOPA, face check, SMS failure) and to read the demo data. It only touches the visitor's own in-browser demo data.

- To ship without it, set `NEXT_PUBLIC_WANGJAI_SIM=0` in `.env.production` and deploy again.
- It must be off before the app ever holds real personal data.

## Check after deploy

With the hook on, run the requirement tests against the live app:

```bash
npm run test:mcp -- --base https://wangjai-app.web.app
```

The tests drive Chrome and an iPhone (WebKit) emulation through the Playwright MCP server and need Google Chrome installed. See `tests/mcp/README.md`.
