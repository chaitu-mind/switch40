# SWITCH40

Prepare smarter. Interview stronger. Switch better.

A local-first interview preparation workspace: planner, syllabus, DSA arena with an in-browser test runner, HLD/LLD exercises, mocks, job CRM, offer comparison and notes. No accounts, paid APIs or server database.

## Run

Requires Node 20.9+.

```sh
npm install
npm run dev        # http://localhost:3000
npm run check      # typecheck, unit tests, production build
npm run e2e        # browser tests (first: npx playwright install chromium)
```

## Your data

Stored in this browser's localStorage, per origin: `localhost` and a deployed URL do not share data. Export a JSON backup from Settings regularly; clearing site data erases it.

Career details come from a profile file in the git-ignored `personal/` folder. `npm run dev` loads `personal/switch40-profile.json` automatically; elsewhere, import it in Settings. Optional keys: `targetMin`, `targetPreferred`, `targetStretch`, `prepStart`, `applyStart`.

```json
{ "kind": "switch40-profile", "version": 1,
  "profile": { "company": "", "designation": "", "responsibilities": "", "previousCtc": 0, "currentCtc": 0 } }
```

## Docs

[Architecture](docs/ARCHITECTURE.md) · [Data model](docs/DATA_MODEL.md) · [Deployment](docs/DEPLOYMENT.md) · [Status](IMPLEMENTATION_STATUS.md)

## Licence

[MIT](LICENSE)
