# Naming conventions

File names are kebab-case. Suffixes say where code runs, so humans, agents and the bundler can tell without opening the file.

| Name | Contents | Runs on |
| --- | --- | --- |
| `*.server.ts` | secrets, external API calls, request handlers | server only. Importing it from client code is a bug. |
| `*.functions.ts` | `createServerFn` wrappers with a Zod `.validator()`; the client-callable boundary over `*.server.ts` | both (handler bodies are stripped from the client bundle) |
| `*.queries.ts` | TanStack Query `queryOptions` over server functions | both |
| `schemas.ts` | Zod schemas and inferred types, at the feature root | both |
| `constants.ts` | value lists and types without Zod, so client code can import them | both |
| `index.ts` | the feature's public surface, client-safe exports only | both |
| `*.test.ts(x)` | Vitest tests, next to the file they test | test |
| `*.tsx` | components | both |

Shared code follows the same suffixes, e.g. `src/lib/env.server.ts`.

Identifiers:

- Server functions: verb + noun (`fetchStarCounts`).
- Query options: `<camel>QueryOptions` (`starCountsQueryOptions`).
- Zod schemas: `<noun>Schema` with an inferred `<Noun>` type (`librarySchema`, `Library`).
