# Implementation status

| Phase | State |
|---|---|
| 0 Inspection | Done: folder was empty |
| 1 Foundation | Done |
| 2 Syllabus | Done |
| 3 DSA Arena | Done: 132 problems, 23 patterns |
| 4 System design | Done: 10 HLD, 8 LLD |
| 5 Career management | Done |
| 6 Persistence | Done |
| 7 QA | Unit and browser tests; see limits below |
| 8 Deployment prep | Config and docs done. **Not deployed, not pushed** |

## Known limits

- No component tests with React Testing Library (libraries installed); behaviour is covered by unit and Playwright tests.
- No ESLint setup and no formal performance audit. The CI workflow has not run on GitHub.
- Accessibility: automated axe checks only, no screen reader pass.
- Problem links are cross-checked against the public NeetCode dataset, not fetched from LeetCode; a few problems have none.
- Syllabus and design content were written for this app and have not had an independent expert review.
- Changing dates or daily hours regenerates the plan; completion stays attached to date and category.
- Code runner does not type-check TypeScript.

## Backlog

- Bring-your-own curriculum: publish a spreadsheet template and an AI prompt; the user imports the file (xlsx or CSV) and the roadmap rebuilds from it. Requires moving syllabus and planner inputs from static content into stored data, with validation.
- Publish a curriculum-neutral starter configuration.
- PostgreSQL, authentication, multi-user.
