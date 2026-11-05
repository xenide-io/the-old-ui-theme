# AGENTS.md — the-old-ui (`@xenide-io/the-old-ui-theme`)

Shared **UI-only** package consumed by all five ShellStack SPAs. This is a git
submodule of `apps/`; it is also published to npm.

## Scope

- Allowed: React components, theme tokens, CSS, icons, suite shell/layout,
  navigation *adapters*, charts, and UI helpers.
- Not allowed: API clients, auth, workspace state, analytics transports,
  database access, or app-specific business logic. Those belong in
  `suite-client` or the app.
- The published entries must not import `next/*` or a router. Apps inject
  navigation through `SuiteNavigationProvider`.

## Entry points

| Entry | Source | Consumer |
|-------|--------|----------|
| `.` | `src/index.ts` | Root UI export |
| `./ui` | `src/components/ui/index.ts` | UI primitives |
| `./suite` | `src/suite/index.ts` | Shell, sidebar, settings, Today, notifications, AI panel |
| `./theme-boot` | `src/suite/lib/theme-boot.ts` | Pre-paint theme script |
| `./styles.css` | `src/app/globals.css` | Theme tokens and `ph-*` classes |
| `./tailwind-preset` | `tailwind-preset.ts` | Tailwind preset |

`src/app/` and `src/components/sections/` are the **Next.js showcase**, not part
of the published product entry. Demo-only helpers (`ShowcaseWrapper`,
`ComponentDocs`, `CodeBlock`, `CollapsibleSection`) must not be required by
apps.

## Commands

```bash
bun run typecheck
bun run test          # vitest
bun run lint
bun run build:lib     # tsup dist for the apps
```

From `apps/`: `make build-theme`, `make sync-theme` (rebuild + copy into each
frontend's `node_modules`).

## Rules

- Keep the published surface small and intentional; remove unused exports rather
  than keeping speculative API.
- Do not edit `dist/` or `.next/` by hand.
- Every exported component needs a test when it has behaviour (focus, keyboard,
  async state), not just a snapshot.
- Use `data-test` for Playwright hooks and preserve `prefers-reduced-motion`.
- Theme tokens live in `src/styles/themes.css`; the contrast test must stay
  green.
- No secrets, API URLs, or app-specific copy in the package.
- Australian English in user-facing copy.
