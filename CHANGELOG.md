# Changelog

All notable changes to this project are documented here.
Format based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/); entries are grouped by milestone.

## [Milestone 1] - 2026-12-01

Branch: `feature/assessment-architecture`

### Added

- Next.js 16 App Router scaffold (TypeScript, Tailwind CSS 4, Turbopack, Cache Components) managed with pnpm.
- shadcn/ui setup (Radix base) with button, input, label, textarea, skeleton, sonner, separator, badge and sheet primitives.
- Server-only API client (`src/lib/api/client.ts`) with envelope unwrapping, timeouts, typed `ApiError` and field-error mapping.
- API DTO types for products, variants, carts, auth tokens and customers.
- httpOnly cookie session helpers for the access token, cart ID and pending checkout.
- `formatPrice` helper (IDR) and a typed `ActionResult` for Server Actions.
- Figma design tokens (brand colors, square radius, paper background texture) and fonts (Montserrat, EB Garamond, Rozha One).
- Layout shell: skip link, responsive header (transparent over the home hero, army green elsewhere) with a mobile menu sheet, footer matching the design, and a global toaster.
- Tooling: Prettier with Tailwind class sorting, Vitest + Testing Library + vitest-axe, Playwright + axe config, `.env.example`.
- Unit tests for the API client, error mapping and price formatting.

### Changed

- Next.js Cursor rule and API integration skill now describe the Cache Components model (`"use cache"`, `cacheTag`, `refresh()`).

### Security

- The access token and cart ID are stored only in httpOnly, `sameSite=lax` cookies (`secure` in production); the API base URL is server-only.

### Documentation

- README: stack, architecture, folder structure, setup, environment variables and scripts.

## [Milestone 0] - 2026-12-01

Branch: `feature/assessment-setup`

### Added

- Assessment-specific Cursor rules in `.cursor/rules/` (project standards, Git workflow, Next.js App Router, React + TypeScript, Tailwind + shadcn/ui, accessibility, API & security, testing).
- Cursor skills in `.cursor/skills/` (UI implementation, API integration, frontend testing, UI quality review, Git milestone workflow, deployment & submission).
- `docs/requirements.md` with the requirement matrix, assumptions, and API summary extracted from the brief.
- `.gitignore`, `.editorconfig` (UTF-8, LF).

### Removed

- Legacy Vue/Nuxt Cursor rules, skills, and hooks copied from another project (they referenced files that do not exist here).
- Legacy `.claude/` agent configuration and state from another project.

### Documentation

- Initial `README.md` and `CHANGELOG.md`.
