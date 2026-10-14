# Typographic Haiku Anthology

A participatory visual poetry room where people publish three-line poems and explore deterministic keyboard-symbol portraits generated from their language.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `artifacts/typographic-haiku` — React/Vite web app and editorial experience
- `artifacts/api-server/src/routes/haikus.ts` — list, publish, and anthology stats endpoints
- `lib/api-spec/openapi.yaml` — source of truth for the haiku API
- `lib/db/src/schema/index.ts` — PostgreSQL schema for published haikus

## Architecture decisions

- Haiku portraits are generated in the browser from the title and three lines, so no image files or generation service are needed.
- Emotional vocabulary constrains opacity, drift, and spacing ranges; the poem text then seeds repeatable values within those limits.
- Emotional meaning stays abstract: portraits add a `felt as` register and alter visibility and movement rather than drawing literal faces.
- Literal motifs are selected with whole-word conditionals, with title imagery taking priority over supporting words in the lines.
- The literal vocabulary currently contains 23 motifs and is listed visibly in the website's System Notes section.
- Every valid poem produces a portrait: unmatched language uses a deterministic abstract signal generated from the poem text rather than returning an empty frame.
- The API stores the three poem lines separately to preserve the author’s line breaks as first-class content.
- Anonymous submissions are represented by a nullable `authorName`; no account is required to publish.
- The frontend consumes generated API hooks from the shared OpenAPI contract rather than hand-written request types.

## Product

- Read the published anthology with always-visible symbol portraits; hover cards to gently move the drawings while poem text stays unchanged.
- Submit a title, exactly three lines, and an optional byline.
- Share a poem using the browser share sheet or clipboard fallback.
- Delete newly submitted poems from the same browser; ownership is verified server-side with a private browser token stored only as a hash in PostgreSQL.
- View the archive count and latest arrival.
- Read an integrated system-notes section centered on five clearly labeled core variables: motif, emotion, opacity, drift, and rhythm.
- Scale and hover/focus are documented separately as transformation and interaction, not counted among the five core variables.

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

_Populate as you build — sharp edges, "always run X before Y" rules._

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
