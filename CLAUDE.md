# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Gamified web app where developers self-assess agentic coding skills via an RPG-style skill tree. Hosted at skill.plepic.com. **Chunk 6 (Terraform & Deploy) complete** — all 6 chunks done. Terraform infra, CI pipeline with full quality gates, production Firebase config.

## Tech Stack

- **Frontend:** React + React Router v7 + Vite + TypeScript SPA, deployed to GitHub Pages from `web/`
- **Backend:** Firebase (Auth with Google, Firestore for user data) — no custom API
- **Styling:** The Plepic design system. plepic.com owns it: `css/styles.css` in `public-web`. Main color is green; use orange once per viewport at most.
  - **One stylesheet.** `index.html` links `https://plepic.com/css/styles.css`. It sets tokens, element defaults, the header and the footer. Never copy a value or rule from it into this repo. Change it in `public-web`.
  - **Build.** `pnpm build` fetches the stylesheet, minifies it, and inlines it as `<style>`. It also stamps `<meta name="plepic-stylesheet" content="sha256-…">`. To build against another copy, set `PLEPIC_STYLESHEET` to an https, `http://localhost` or `file:` URL. `pnpm dev` loads the live link.
  - **Stay current.** `pages.yml` runs hourly. It redeploys when the hash of the live stylesheet differs from the stamp on skill.plepic.com.
  - **Header and footer** use plepic.com's markup and class names. The open phone menu is `nav.active`. Do not write CSS for them here.
  - **Fonts:** The build copies the fonts the stylesheet names from plepic.com into `web/fonts/`. Do not add them to `public/`. Material Symbols Rounded is the only self-hosted font: a 6.5 KB subset, `public/fonts/material-symbols-rounded.woff2`, declared in `src/fonts.css`. A new icon name renders as its text until you fetch the subset again with the URL in `src/fonts.css`.
  - **Design guard:** `pnpm test:design` builds, then tests `vite preview`. It checks the 12px text floor, 18 to 21px running text, overflow, axe, and that the header and footer match plepic.com. It runs in the `e2e-tests` job.
- **Infra:** Terraform for Firebase provisioning; security rules (`firestore.rules`) deploy through Terraform (`google_firebaserules_ruleset` + `google_firebaserules_release`), run `terraform apply` from `infra/`; `firestore.indexes.json` is empty and not managed by Terraform. Before running Terraform: `export GOOGLE_OAUTH_ACCESS_TOKEN=$(gcloud auth print-access-token)`
- **Preview Environments:** Each PR gets a Cloud Run service (`preview-pr-{number}`) running SPA + Firebase emulators via nginx reverse proxy. See `docs/superpowers/specs/2026-04-16-preview-environments-design.md`
- **Package manager:** pnpm (not npm)

## Build & Quality Commands

```bash
pnpm install          # install dependencies
pnpm dev              # local dev server (Vite)
pnpm build            # production build (typecheck + vite build → web/)
pnpm test             # run unit tests in watch mode (Vitest)
pnpm test:run         # run unit tests once
pnpm test <file>      # run a single test file
pnpm emulators        # start Firebase Auth + Firestore emulators (requires Java 21+)
pnpm test:e2e         # run E2E tests (assumes emulators running)
pnpm test:e2e:emulator # run E2E tests with auto-managed emulators
pnpm test:design      # build, then check type size, overflow, axe and plepic.com parity on vite preview
pnpm lint             # ESLint (includes sonarjs complexity/duplication rules)
pnpm format           # Prettier
pnpm typecheck        # tsc --noEmit
pnpm test:mutate      # Stryker mutation testing on data layer (~2 min, manual/CI only)
```

Pre-commit hooks (Husky + lint-staged) enforce: ESLint, Prettier, type-check.
Pre-push hook runs unit tests only (`pnpm test:run`); CI runs the E2E tests.

## Key Directories

- `web/` — SPA deployment target (GitHub Pages serves from here)
- `docs/prototypes/prototype-c2.html` — **The reference prototype** (Quest Paths "Scrollwork"). Use this as the visual/interaction reference when building React components.
- `docs/` — Requirements, design specs, skill tree content
- `docs/plans/` — Implementation plans (named `yyyy-mm-dd-<topic>.md`)
- `docs/superpowers/specs/` — Design specifications and brainstorm plans
- `src/data/skill-trees.json` — Static skill tree data (3 axes: autonomy, parallel execution, skill usage) with Material Symbols icons
- `src/firebase.ts` — Firebase app and Auth init, emulator detection; `src/firestore.ts` — Firestore init. Import `src/data/auth.ts` only with `import()`: a static import puts Firebase Auth back into the landing bundle. The landing page renders before Firebase loads; the `plepic-skill-signed-in` localStorage flag makes a returning signed-in user wait for it instead (`src/contexts/AuthContext.tsx`)
- `src/contexts/AuthContext.tsx` — Auth state context + `useAuth()` hook
- `src/pages/` — Page components: LandingPage (unauthenticated), ProfilePage (owner/visitor), SharedResultPage
- `src/hooks/` — Custom hooks: useSkillState (shared claim/unclaim/animation/safety-zone logic), useSyncState, useAuthActions, useClaimAnimation, useActiveAxis, useDialog, useOwnerRedirect, usePageViewTracking, usePublicProfile
- `src/components/` — React components: Header, Hero, SafetyZoneSelector, SafetyZoneBadge, StakesSelector, SkillTree, SkillTreeLayout, QuestPath, PathNav, SkillNode, LevelCrest, CelebrationEffect, FirstRunHint, SignInModal, ConfirmDialog, Toast, ShareButton, TrainingCTA
- `src/analytics.ts` — Google Analytics 4 setup and page-view tracking
- `src/fonts.css` — The Material Symbols font-face
- `public/` — Static assets: favicons, og-image, `fonts/` (the Material Symbols subset)
- `src/types/skill-tree.ts` — TypeScript interfaces for skill tree data and app state
- `src/data/` — Data module (skill-trees.ts), state persistence (state.ts), auth helpers (auth.ts), Firestore sync (sync.ts), sharing (share.ts), profile (profile.ts), progression (progression.ts), links (links.ts), Firestore helpers (firestore-utils.ts)
- `infra/` — Terraform config (google-beta provider, Firebase project + Firestore, GCS remote state, preview env infra)
- `preview/` — Preview environment container (Dockerfile, nginx.conf, startup.sh, seed.mjs, firebase.json). Seeder uses firebase-admin with deterministic UIDs (`demo-alice`, `demo-bob`) so `/profile/demo-alice` is a stable preview link across deploys.
- `design/` — Playwright design guard against the built app (`pnpm test:design`)
- `e2e/` — Playwright + playwright-bdd E2E tests (Gherkin features + step definitions)
- `e2e/helpers/emulator.ts` — Firebase emulator REST API helpers for E2E tests
- `firestore.rules` — Firestore security rules (public read, owner-only write with schema validation)
- `.claude/skills/` — Custom Claude Code skills (validate-design, brainstorming, impeccable design suite)
- `.claude/settings.json` — Claude Code hooks (SessionStart for cloud dependency install)
- `scripts/cloud-install.sh` — Cloud session dependency installer (pnpm + Playwright)
- `scripts/dev-emulators.sh` — Starts the Firebase emulators (`pnpm emulators`)
- `scripts/screenshot-visitor.mjs` — Mobile + desktop screenshots of `/profile/demo-alice` (needs emulators + dev server running)

## Architecture Decisions

- **No SSR** — pure client-side SPA. GitHub Pages 404.html trick for SPA routing
- **localStorage-first** — users interact without auth; state syncs to Firestore on login
- **Conflict resolution:** Firestore wins silently over localStorage
- **All synced profiles are public** — no sharing toggle for MVP
- **Skill tree data is static** — bundled from `src/data/skill-trees.json`, not stored in Firestore
- **Firestore schema:** flat `users/{userId}` document with skills map + safetyZone + profile info

## Implementation Order

The design spec defines 6 ordered chunks. See `docs/superpowers/specs/2026-04-04-agentic-skills-webapp-design.md` for details.

1. ~~Visual Prototype~~ ✅ (Chunk 1)
2. ~~Foundation~~ ✅ (Chunk 2) — `docs/superpowers/specs/2026-04-05-chunk2-foundation.md`
3. ~~Component UI~~ ✅ (Chunk 3) — `docs/superpowers/specs/2026-04-05-chunk3-component-ui.md`
4. ~~Firebase Local~~ ✅ (Chunk 4) — `docs/superpowers/specs/2026-04-05-chunk4-firebase-local.md`
5. ~~Shareable Results~~ ✅ (Chunk 5) — `docs/superpowers/specs/2026-04-05-chunk5-shareable-results.md`
6. ~~Terraform & Deploy~~ ✅ (Chunk 6) — `docs/superpowers/specs/2026-04-05-chunk6-terraform-deploy.md`

## E2E Test Patterns

This project does not cut corners on E2E tests. All Playwright steps must follow these rules:

- **Never use `waitForTimeout`** — always wait for a real condition (`toBeVisible`, `toHaveAttribute`, `toPass`)
- **Never use `force: true`** on clicks — if Playwright can't click it, the test has a timing bug to fix
- **Wait for state changes after actions** — after a claim click, wait for the card header's accessible name to end with the new state (e.g. `getByRole('button', { name: /, reached$/ })`; anchor it, because a plain "reached" substring also matches "not yet reached") with a generous timeout (10000ms)
- **Assert actionability before interacting** — use `expect(btn).toBeVisible()` before clicking buttons that may not be rendered yet
- **Use `toPass()` with retry intervals** for polling external state (Firestore assertions) instead of fixed delays
- **Use semantic selectors** — `getByRole`, `getByLabel`, `getByText`, aria attributes. No CSS class selectors
- **Test isolation** — every scenario starts with cleared emulator data and localStorage (handled by the `Before` hook in `e2e/steps/common.ts`)

## Cloud Development (claude.ai/code)

This project supports Claude Code cloud sessions. On session start, `scripts/cloud-install.sh` runs automatically via the SessionStart hook in `.claude/settings.json` to install pnpm dependencies and Playwright's Chromium.

When `SKILL_ENV=claude_web` (set in the cloud environment), skip these:

- **`pnpm test:mutate`** — Stryker mutation testing runs in CI only, too slow/heavy for cloud sessions
- **Terraform commands** — no GCP credentials in cloud; infra changes are local-only

**Web UI environment name:** `claude-web`

**Web UI setup script** (paste into environment settings):

```bash
#!/bin/bash
npm install -g firebase-tools
npx playwright install-deps chromium
```

**Web UI environment variables:**

```
SKILL_ENV=claude_web
```

The cloud VM has Node.js 22, OpenJDK 21, pnpm, and Docker pre-installed. Network access level: **Trusted** (covers npm registry, googleapis.com for Firebase).

## Development Practices

- Use context7 (`npx ctx7@latest`) when working with any third-party library for up-to-date docs
- Use chrome dev tools MCP for visual testing
- Gherkin/BDD tests for main user flows; Firebase emulator for E2E tests
- TypeScript with strong types throughout
- Mobile-first, playful > serious, less is more
- **No project/user memories** — do not use the Claude Code memory system for this project. All project knowledge belongs in CLAUDE.md or docs/ files checked into git.

## Preview Environment Gotchas

- GCP org policy `iam.allowedPolicyMemberDomains` blocks `--allow-unauthenticated` on Cloud Run. Use `--no-invoker-iam-check` instead.
- Firebase Auth emulator `accounts:signUp` rejects `localId` (`UNEXPECTED_PARAMETER`). Use dynamic UIDs from the signUp response.
- `firebase-tools@15` requires Java 21+. Debian Bookworm ships 17. Install `temurin-21-jre` from Adoptium (needs `ca-certificates`).
- `firebase setup:emulators:firestore` in Dockerfile pre-downloads the JAR — saves ~4s on cold start.
- `--no-traffic` not supported when creating a new Cloud Run service.
- `gcloud run deploy` doesn't support individual `--startup-probe-*` flags.
