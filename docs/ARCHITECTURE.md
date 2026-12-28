# Architecture

A modular monolith on Next.js App Router, statically prerendered.

| Layer | Path | Role |
|---|---|---|
| Content | `src/content` | Syllabus, problems, patterns, design exercises (versioned with code) |
| Domain | `src/domain` | Zod schemas, revision, stats, recommendations, planner, offers, CSV |
| Store | `src/lib/store` | Persistence, recovery, import/export, React binding |
| Judge | `src/lib/judge` | Type stripping (sucrase) and test harness run in a Web Worker |
| UI | `src/components`, `src/app` | shadcn-style primitives, features, routes |

- **No server state.** `/api/health` is the only Route Handler; there is nothing else for a server to do until accounts exist.
- **Code execution** runs only your own code, in a Web Worker terminated after 5 s. It cannot read the page or localStorage, and CSP limits network access to this origin. It is not a sandbox for untrusted third-party code. TypeScript is not type-checked.
- **UI primitives** are hand-written in shadcn conventions; `components.json` allows `shadcn add` later.
- **Multi-user path:** replace `persistence.ts` with a repository over PostgreSQL (Neon) and Prisma, keep the Zod schemas, add authentication.
