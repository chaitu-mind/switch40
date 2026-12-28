# Guidance for contributors and agents

- Read IMPLEMENTATION_STATUS.md first and continue from it.
- Strict TypeScript. Business logic goes in `src/domain` (pure, unit tested), content in `src/content`, UI in `src/components`.
- Never show invented statistics or non-functional controls.
- No paid services or APIs. Never commit `personal/` or backups.
- A schema change needs a `DATA_VERSION` bump and a migration in `src/lib/store/persistence.ts`.
- A new problem needs tests; `npm run test` executes every reference solution.
- Run `npm run check` and `npm run e2e` before committing.
