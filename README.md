# Union Bakery — Cake E-commerce

Cake e-commerce website built for the **Antikode Frontend Developer Test**. Users browse cakes, manage a shopping cart (with cake wording and greeting card messages), enter delivery details, and check out after logging in.

> Status: **Milestone 2 — catalog.** Home, Shop and Product Detail pages are live against the API; cart, auth and checkout come next. See [Project Progress](#project-progress--milestones).

## Project Overview

- **Goal:** deliver a production-quality cake shop frontend that follows the provided Figma design and integrates the Antikode (Shopify-backed) API.
- **Target users:** customers ordering cakes online for delivery.
- **Solution summary:** a Next.js App Router application where Server Components and Server Actions talk to the API (backend-for-frontend pattern) and keep the access token and cart ID in httpOnly cookies.
- **Requirements:** see [docs/requirements.md](docs/requirements.md) for the full requirement matrix and assumptions.

## Key Features

| Feature          | Description                                                  | Status  |
| ---------------- | ------------------------------------------------------------ | ------- |
| Home page        | Hardcoded content plus 4 products from the API               | Done    |
| Shop page        | Product listing                                              | Done    |
| Product detail   | Variant selection; Add to Cart disabled when out of stock    | Done    |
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
- **Caching.** Public product data is cached with `"use cache"` + `cacheLife("hours")` + `cacheTag("products")`; per-user data (cart, customer) stays dynamic and renders inside `<Suspense>`. Home and Shop are prerendered; four product pages are prerendered at build time and the rest are rendered on first visit and then cached (ISR).
- **Rate limits.** The API allows only a few requests per second. GET reads retry up to twice after a `429` (honouring `Retry-After`, capped at 5 s); mutations never retry automatically.
- **Domain mapping.** `src/lib/catalog.ts` maps API DTOs to UI models (`Product`, `ProductDetailView`), so components never depend on the raw Shopify shape.
- **Design tokens.** Figma colors (army green `#3F4B1F`, raisin black `#211D1F`, philippine brown `#661419`) and fonts are defined as Tailwind theme tokens in `src/app/globals.css`.

### Folder structure

```text
src/
  app/                 # routes, root layout, global styles
  components/
    catalog/           # product card/grid, price, PDP form, variant picker, skeletons
    common/            # empty/error state primitives
    home/              # home page sections
    layout/            # header, mobile nav, footer, logo
    ui/                # shadcn/ui primitives
  lib/
    api/               # server-only API client, product reads, DTO types, error mapping
    catalog.ts         # DTO -> UI model mapping
    validation.ts      # zod schemas shared by forms and Server Actions
    session.ts         # httpOnly cookie helpers
    format.ts          # price formatting
    action-result.ts   # typed Server Action results
    home-content.ts    # hardcoded home page copy and imagery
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

## Assumptions & Known Limitations

- **Prices in thousands.** Following the design, catalog prices are shown in thousands of rupiah (`850` = Rp 850.000) with an explanatory note; screen readers get the full amount.
- **Home imagery.** Figma assets could not be exported (view-only file and Figma API plan limits), so the hardcoded home sections use product photography from the store CDN.
- **Badges.** "Best seller" / "Seasonal" badges in the design are not provided by the API and are therefore not shown.
- **Out of stock.** A variant is out of stock when `availableForSale` is `false`; it stays selectable (to show it is sold out) but Add to Cart is disabled.
- **Unknown product URLs** render the not-found UI; because the product page streams inside a Suspense boundary, the HTTP status is 200 rather than 404.
- **FAQ, Terms and Privacy** have no designs or content in the brief; their links point to anchors only.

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
| M2 — Catalog (home, shop, product detail) | `feature/assessment-catalog`      | Completed   |
| M3 — Cart, auth, delivery & checkout      | `feature/assessment-cart-auth`    | Not started |
| M4 — UI fidelity & responsive             | `feature/assessment-ui`           | Not started |
| M5 — Testing & QA                         | `feature/assessment-testing`      | Not started |
| M6 — Deployment                           | `feature/assessment-deployment`   | Not started |
| M7 — Final review & submission            | `feature/assessment-final-review` | Not started |

## Changelog

See [CHANGELOG.md](CHANGELOG.md).
