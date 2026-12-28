# Guidance for contributors and agents

- Read IMPLEMENTATION_STATUS.md first and continue from it.
- Strict TypeScript. Business logic goes in `src/domain` (pure, unit tested), content in `src/content`, UI in `src/components`.
- Never show invented statistics or non-functional controls.
- No paid services or APIs. Never commit `personal/` or backups.
- A schema change needs a `DATA_VERSION` bump and a migration in `src/lib/store/persistence.ts`.
- A new problem needs tests; `npm run test` executes every reference solution.
- Run `npm run check` and `npm run e2e` before committing.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
