# AGENTS.md

## Repo shape
- This is a single Next.js App Router app rooted at `/workspace`, not a real monorepo. `pnpm-workspace.yaml` only carries PNPM `allowBuilds` settings.
- The UI entry path is `app/page.tsx -> app/components/index.tsx` (`Main`). Read that file first before changing chat/conversation behavior.
- Multi-app support via dynamic route `app/[appCode]/page.tsx`; configured apps are accessible under `/<code>`, e.g., `/demo`. The default app is controlled by `defaultApp` in `config/apps.yaml`.
- Client-side network calls should go through `service/index.ts` helpers built on `service/base.ts`; they target the local `API_PREFIX` (`/api`), not Dify directly.
- Server-side Dify wiring is centralized in `app/api/utils/common.ts`. Route handlers under `app/api/**/route.ts` are thin wrappers around `dify-client` plus `session_id` cookie handling.
- Locale resolution is split between `i18n/server.ts` and `i18n/client.ts`; `app/layout.tsx` sets `<html lang>` from the server-side locale.

## Setup and config
- Runtime app configuration lives in `config/apps.yaml` (local, ignored) with a tracked example at `config/apps.example.yaml`.
- App-specific behavior is now split between `config/apps.yaml` per-app metadata and Dify-managed `/parameters` fields such as `opening_statement`; check `lib/app-config.ts` and `app/components/index.tsx` before changing product text, locale defaults, or prompt-display behavior.

## Commands and verification
- Local package manager is PNPM (`pnpm-lock.yaml`, Husky runs `pnpm lint-staged`), but `pnpm lint` / `pnpm exec tsc --noEmit` currently fail early with `ERR_PNPM_IGNORED_BUILDS` until `pnpm approve-builds` is run for `@parcel/watcher`, `sharp`, and `unrs-resolver`.
- For one-off verification without changing install state, use local binaries directly:
  - `./node_modules/.bin/next build`
  - `./node_modules/.bin/tsc --noEmit`
  - `./node_modules/.bin/eslint .`
- Run them in this order: `next build -> tsc --noEmit -> eslint .`. `tsconfig.json` includes `.next/types/**/*.ts`, so `tsc` needs a build first.
- Do not trust `next build` alone as a quality gate here. `next.config.js` sets `eslint.ignoreDuringBuilds = true` and `typescript.ignoreBuildErrors = true`, so production builds skip both checks.
- No test files were found by a repo-wide `**/*.{test,spec}.{ts,tsx,js,jsx}` search. Do not claim test coverage unless you add tests yourself.
- The Dockerfile uses Yarn (`yarn install --frozen-lockfile`, `yarn build`) even though the checked-in lockfile is PNPM. Treat container workflow and local workflow as different until the repo is cleaned up.

## Conventions worth preserving
- Use the `@/*` path alias from `tsconfig.json` for imports.
- Prefer the existing component split from `.cursor/rules`: base primitives in `app/components/base/**`, larger features in sibling folders like `chat`, `workflow`, and `sidebar`.
- Preserve the App Router server/client boundary. `app/layout.tsx`, `app/api/**`, and `i18n/server.ts` are server-side; `app/components/index.tsx` is a client component.
- Existing `.cursor/rules/*.mdc` files are high-signal local guidance. Read `project-structure.mdc`, `api-client.mdc`, `i18n.mdc`, `ui-components.mdc`, and `typescript-react.mdc` before broad changes.

## Known debt / gotchas
- The repo already contains many `as any` and one `@ts-expect-error` (for example in `app/components/index.tsx`, `app/api/chat-messages/route.ts`, and `i18n/server.ts`). Treat those as debt, not as style to copy.
- Current verification reveals existing lint errors and existing type errors after `.next/types` are generated. If your change is small, isolate your validation to the affected files and call out unrelated pre-existing failures.
