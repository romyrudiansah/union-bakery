# Union Bakery — Cake E-commerce

Cake e-commerce website built for the **Antikode Frontend Developer Test**. Users browse cakes, manage a shopping cart (with cake wording and greeting card messages), enter delivery details, and check out after logging in.

> Status: **Milestone 1 — architecture & foundation.** The app shell (header, footer, design tokens) and the API/session layer are in place; catalog and cart features come next. See [Project Progress](#project-progress--milestones).

## Project Overview

- **Goal:** deliver a production-quality cake shop frontend that follows the provided Figma design and integrates the Antikode (Shopify-backed) API.
- **Target users:** customers ordering cakes online for delivery.
- **Solution summary:** a Next.js App Router application where Server Components and Server Actions talk to the API (backend-for-frontend pattern) and keep the access token and cart ID in httpOnly cookies.
- **Requirements:** see [docs/requirements.md](docs/requirements.md) for the full requirement matrix and assumptions.

## Key Features

| Feature          | Description                                                  | Status  |
| ---------------- | ------------------------------------------------------------ | ------- |
| Home page        | Hardcoded content plus 4 products from the API               | Planned |
| Shop page        | Product listing                                              | Planned |
| Product detail   | Variant selection; Add to Cart disabled when out of stock    | Planned |
| Shopping cart    | Add, remove, update quantity, cake wording, greeting message | Planned |
| Delivery details | Delivery date, time, phone number                            | Planned |
| Checkout         | Success toast, no dedicated checkout page                    | Planned |
| Authentication   | Register, login; checkout resumes automatically after login  | Planned |

## Technology Stack

| Area                   | Choice                                                             |
| ---------------------- | ------------------------------------------------------------------ |
| Framework              | Next.js 16 (App Router, Turbopack, Cache Components) with React 19 |
| Language               | TypeScript (strict)                                                |
| Styling                | Tailwind CSS 4 with shadcn/ui (Radix primitives)                   |
| Forms & validation     | react-hook-form + zod                                              |
| Notifications          | sonner (via the shadcn `Toaster`)                                  |
| Fonts                  | Montserrat, EB Garamond (italic), Rozha One via `next/font`        |
| Unit / component tests | Vitest + Testing Library + vitest-axe                              |
| End-to-end tests       | Playwright + @axe-core/playwright                                  |
| Code quality           | ESLint (`eslint-config-next`), Prettier (+ Tailwind class sorting) |
| Package manager        | pnpm                                                               |

## Architecture

- **Backend-for-frontend.** The browser never calls the upstream API. Server Components read data and Server Actions perform mutations through `src/lib/api/client.ts` (`server-only`).
- **Session in httpOnly cookies.** `src/lib/session.ts` stores the access token (`ub_token`), the cart ID (`ub_cart`) and a pending-checkout payload (`ub_pending_checkout`), so none of them are readable from client JavaScript.
- **Typed API layer.** `apiFetch` unwraps the `{ success, data }` envelope, applies a timeout, and throws a typed `ApiError` (rate limit, invalid input, invalid credentials, not authenticated, network) that the UI maps to friendly messages.
- **Caching.** Public product data is cached with `"use cache"` + `cacheTag`; per-user data (cart, customer) stays dynamic and renders inside `<Suspense>`.
- **Design tokens.** Figma colors (army green `#3F4B1F`, raisin black `#211D1F`, philippine brown `#661419`) and fonts are defined as Tailwind theme tokens in `src/app/globals.css`.

### Folder structure

```text
src/
  app/                 # routes, root layout, global styles
  components/
    layout/            # header, mobile nav, footer, logo
    ui/                # shadcn/ui primitives
  lib/
    api/               # server-only API client, DTO types, error mapping
    session.ts         # httpOnly cookie helpers
    format.ts          # price formatting
    action-result.ts   # typed Server Action results
    navigation.ts      # header/footer link config
tests/
  e2e/                 # Playwright specs
  stubs/               # test stubs (server-only)
docs/requirements.md   # requirement matrix and assumptions
```

## Getting Started

Requirements: Node.js >= 20.9 (developed on Node 24) and pnpm.

```bash
pnpm install
cp .env.example .env.local   # then adjust values if needed
pnpm dev                     # http://localhost:3000
```

### Environment variables

| Variable                     | Required | Description                                                                                 |
| ---------------------------- | -------- | ------------------------------------------------------------------------------------------- |
| `API_BASE_URL`               | Yes      | Base URL of the Antikode API, e.g. `https://api-natron.antikode.dev/api`. Server-side only. |
| `E2E_EMAIL` / `E2E_PASSWORD` | No       | Test account used by authenticated Playwright specs.                                        |
| `E2E_BASE_URL`               | No       | Run Playwright against an already running deployment instead of a local build.              |

### Scripts

| Script                              | Purpose                                                                        |
| ----------------------------------- | ------------------------------------------------------------------------------ |
| `pnpm dev`                          | Start the dev server                                                           |
| `pnpm build` / `pnpm start`         | Production build / serve                                                       |
| `pnpm lint` / `pnpm lint:fix`       | ESLint                                                                         |
| `pnpm typecheck`                    | Generate route types and run `tsc --noEmit`                                    |
| `pnpm format` / `pnpm format:check` | Prettier                                                                       |
| `pnpm test` / `pnpm test:watch`     | Vitest unit and component tests                                                |
| `pnpm test:e2e`                     | Playwright end-to-end tests (run `pnpm exec playwright install chromium` once) |

## Development Workflow

- **Branching:** one branch per milestone, `feature/assessment-<scope>`, created from the latest `main`. No direct commits to `main`.
- **Commits:** [Conventional Commits](https://www.conventionalcommits.org/) — `<type>(<scope>): <subject>`.
- **Merging:** each milestone is validated (lint, typecheck, tests, build), documented (README + CHANGELOG), pushed, merged into `main` with `--no-ff`, and `main` is pushed and verified.
- **AI-assisted development:** project rules and skills for Cursor live in `.cursor/rules/` and `.cursor/skills/`.

## Project Progress & Milestones

| Milestone                                 | Branch                            | Status      |
| ----------------------------------------- | --------------------------------- | ----------- |
| M0 — Repository & tooling setup           | `feature/assessment-setup`        | Completed   |
| M1 — Architecture & foundation            | `feature/assessment-architecture` | Completed   |
| M2 — Catalog (home, shop, product detail) | `feature/assessment-catalog`      | Not started |
| M3 — Cart, auth, delivery & checkout      | `feature/assessment-cart-auth`    | Not started |
| M4 — UI fidelity & responsive             | `feature/assessment-ui`           | Not started |
| M5 — Testing & QA                         | `feature/assessment-testing`      | Not started |
| M6 — Deployment                           | `feature/assessment-deployment`   | Not started |
| M7 — Final review & submission            | `feature/assessment-final-review` | Not started |

## Changelog

See [CHANGELOG.md](CHANGELOG.md).
