# Data model

One JSON document at `switch40:data`, defined in `src/domain/schema.ts` (version 1).

| Key | Content |
|---|---|
| `settings` | profile, targets, dates, daily hours, language |
| `topics`, `problems`, `designs` | progress keyed by content id: status, notes, revision date, history or attempts, code, diagram |
| `tasks`, `customTasks` | overrides of the generated plan, and your own tasks |
| `mocks`, `applications`, `offers`, `notes`, `stories` | records with ids |

- `switch40:backup`: copy taken before the last delete, import or reset (one step).
- `switch40:corrupt`: original text whenever stored data failed validation; valid records are salvaged.
- Data from a newer version is never overwritten.
- Import replaces only after confirmation; merge never changes existing records.
