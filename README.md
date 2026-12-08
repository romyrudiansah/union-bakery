# Union Bakery — Cake E-commerce

Cake e-commerce website built for the **Antikode Frontend Developer Test**. Users browse cakes, manage a shopping cart (with cake wording and greeting card messages), enter delivery details, and check out after logging in.

> Status: **Milestone 8 — creative motion polish (local).** Preview on `feature/assessment-motion-polish` before push. See [Project Progress](#project-progress--milestones).

- **Production URL:** https://union-bakery-three.vercel.app
- **Repository:** https://github.com/romyrudiansah/union-bakery

## Project Overview

- **Goal:** deliver a production-quality cake shop frontend that follows the provided Figma design and integrates the Antikode (Shopify-backed) API.
- **Target users:** customers ordering cakes online for delivery.
- **Solution summary:** a Next.js App Router application where Server Components and Server Actions talk to the API (backend-for-frontend pattern) and keep the access token and cart ID in httpOnly cookies.
- **Requirements:** see [docs/requirements.md](docs/requirements.md) for the full requirement matrix and assumptions.

## Key Features

| Feature           | Description                                                        | Status |
| ----------------- | ------------------------------------------------------------------ | ------ |
| Home page         | Hardcoded content plus 4 products from the API                     | Done   |
| Shop page         | Product listing                                                    | Done   |
| Product detail    | Variant selection; Add to Cart disabled when out of stock          | Done   |
| Shopping cart     | Add, remove, update quantity, cake wording, greeting message       | Done   |
| Delivery details  | Delivery date, time, phone number                                  | Done   |
| Checkout          | Success toast, no dedicated checkout page                          | Done   |
| Authentication    | Register, login; checkout resumes automatically after login        | Done   |
| Responsive & a11y | Mobile, tablet and desktop layouts; keyboard, focus and axe checks | Done   |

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
- **Caching.** Public product data is cached with `"use cache"` + `cacheLife("hours")` + `cacheTag("products")`; per-user data (cart, customer) stays dynamic and renders inside `<Suspense>`. Home and Shop are prerendered; one product page is prerendered at build time and the rest are rendered on first visit and then cached (ISR).
- **Rate limits.** The API allows only a few requests per second. GET reads retry up to four times after a `429` (honouring `Retry-After`, capped at 5 s); mutations never retry automatically. `next build` prerenders in a single worker with low concurrency (`experimental.staticGeneration*` in `next.config.ts`) so parallel workers do not exceed the read limit and fail the build. Cart controls are disabled while a mutation is pending, and quantity changes are submitted once from the edit view (as in the design) instead of on every click.
- **Cart.** Server Actions in `src/actions/cart.ts` create the cart on the first add (linked to the customer when logged in), add/update/remove lines and call `refresh()` so the header count and the drawer re-render from the server. Cake wording and greeting card are stored as the `Cake Wording` / `Greetings` line attributes. The cart drawer (`src/components/cart/`) switches between the cart, line editor and delivery views; the delivery form (calendar and time select) is lazy-loaded with `next/dynamic` the first time the delivery view opens, so it is not part of every page's JavaScript.
- **Checkout & login resume.** `checkoutAction` validates the delivery details. Guests get their details saved in the httpOnly `ub_pending_checkout` cookie (30 minutes) and are redirected to `/login?next=checkout`. After a successful login or registration, `finishSignIn` links the cart to the customer and completes the pending checkout in the same Server Action, then the UI shows the success toast. If the resumed checkout fails, the drawer reopens on the delivery view with an error toast.
- **Account.** `/account` shows the customer from `GET /customer` and offers logout; guests are redirected to `/login`.
- **Domain mapping.** `src/lib/catalog.ts` maps API DTOs to UI models (`Product`, `ProductDetailView`), so components never depend on the raw Shopify shape.
- **Design tokens.** Figma colors (army green `#3F4B1F`, raisin black `#211D1F`, philippine brown `#661419`) and fonts are defined as Tailwind theme tokens in `src/app/globals.css`, together with the `paper-texture` background utility.
- **UI & accessibility.** Login and register use the logo-only header from their Figma frames; every other page uses the full navigation. Forms share underlined field styles (`src/components/common/field-styles.ts`). A skip link, visible focus styles, labelled icon buttons and a password visibility toggle are provided; the cart drawer traps focus, closes on `Escape` and returns focus to the control that opened it. Motion covers page enter, hero/quality ken burns, scroll-revealed home sections, staggered signature and shop cards, gallery crossfade with keyboard/swipe, drawer view enters and a checkout success panel, add-to-cart “Added” feedback with cart-count pop, quantity ticks, optional-field expands, variant soft-pop, hero CTAs, a soft home-header scrim, and mobile-nav stagger. Animations are disabled when `prefers-reduced-motion` is set. Layouts are checked for horizontal overflow at 360, 768, 1024, 1280 and 1440 px. The shop grid uses 2 / 3 / 3 / 4 columns from mobile through `lg` (tablet) and switches to four columns at `xl`. Desktop frame spacing (hero offset, group-order image, header) starts at `xl`; `lg` keeps a wider tablet layout.

### Folder structure

```text
src/
  actions/             # Server Actions: cart, checkout, auth
  app/                 # routes, root layout, global styles
  components/
    auth/              # login/register forms, logout button, auth notices
    cart/              # cart drawer, line item/editor, delivery form, header cart button
    catalog/           # product card/grid, price, PDP form, variant picker, skeletons
    common/            # empty/error state primitives
    home/              # home page sections
    layout/            # header, mobile nav, footer, logo
    ui/                # shadcn/ui primitives
  lib/
    api/               # server-only API client, product/cart/auth endpoints, DTO types, errors
    catalog.ts         # product DTO -> UI model mapping
    cart.ts            # cart DTO -> UI model mapping
    cart-session.ts    # per-request cached current cart
    checkout.ts        # checkout completion and pending-checkout handling
    delivery.ts        # delivery time slots and date rules (Asia/Jakarta)
    validation.ts      # zod schemas shared by forms and Server Actions
    session.ts         # httpOnly cookie helpers
    format.ts          # price formatting
    action-result.ts   # typed Server Action results
    home-content.ts    # hardcoded home page copy and imagery
    navigation.ts      # header/footer link config
tests/
  e2e/                 # Playwright specs and shared helpers (axe, overflow, console errors)
  stubs/               # test stubs (server-only)
docs/requirements.md   # requirement matrix and assumptions
```

## Getting Started

Requirements: Node.js 24 (`engines` is pinned to `24.x` so Vercel does not pick a newer major) and pnpm.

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

## Testing

### Unit and component tests (Vitest)

```bash
pnpm test
```

Tests live next to the code they cover (`*.test.ts(x)`) and run in jsdom. Server modules are tested with mocked `fetch`, cookies (`next/headers`), `next/cache` and API modules; components are queried by role and label and checked with `vitest-axe`.

| Area                    | Covered                                                                                                                                                             |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| API client & errors     | Envelope parsing, field errors, `429` retries for reads only, network and non-JSON failures, friendly error copy                                                    |
| Server Actions          | Add to cart (new cart, existing cart, expired cart fallback, no new cart on `429`), update/remove line, checkout, login/register/logout                             |
| Checkout & login resume | Pending checkout stored for guests, resumed after login/registration, expired token re-queues the checkout, empty cart                                              |
| Session & cart          | httpOnly cookie options and expiry, unmodified cart IDs, corrupt pending-checkout cookies, cart DTO mapping, unreadable carts                                       |
| Domain rules            | Delivery window and slots (Asia/Jakarta), zod schemas, price formatting, catalog mapping                                                                            |
| Components              | PDP purchase form (sold out, variant price), cart button, drawer views and focus return, line item, line editor, delivery form, login form outcomes, password field |

### End-to-end tests (Playwright)

```bash
pnpm exec playwright install chromium   # once
pnpm test:e2e                           # builds and starts the app, then runs desktop + mobile projects
E2E_BASE_URL=https://example.vercel.app pnpm test:e2e   # against a running deployment
```

Specs run serially in one worker against the real API, with pauses between cart mutations to stay under its rate limits. Every spec fails on browser console errors, and axe scans (WCAG 2.0/2.1 A + AA) fail on any violation.

| Spec                           | Covers                                                                                                                                                                    | Projects                                                           |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| `smoke.spec.ts`                | Home hero + 4 products, shop listing → product page, header / mobile menu navigation, 404 page, login/register; axe on each                                               | desktop, mobile                                                    |
| `product.spec.ts`              | Sold-out size (`birthday-cake` 20 cm) disables Add to Cart, selected with the keyboard; axe on the product page                                                           | desktop, mobile                                                    |
| `cart-checkout.spec.ts`        | Guest add with cake wording → drawer → edit quantity → remove; guest checkout redirects to `/login?next=checkout` with the delivery details saved; axe on the open drawer | desktop only (rate limits)                                         |
| `cart-checkout.spec.ts` (auth) | Checkout resumes and completes right after login                                                                                                                          | desktop, **skipped unless `E2E_EMAIL` and `E2E_PASSWORD` are set** |
| `auth-flow.spec.ts`            | Registers a throwaway customer mid-checkout (order completes), then covers `/account`, logout, login and invalid credentials                                              | desktop only (rate limits)                                         |
| `quality.spec.ts`              | No horizontal overflow at 360/768/1024/1280/1440 px on the main routes, hero image preloaded, responsive images declare `sizes`                                           | desktop only (resizes one page)                                    |

The cart specs remove every line they add at the end of a successful run. Each Playwright test uses a fresh browser context, so a failed run can only leave lines in an anonymous cart that nothing references.

## Assumptions & Known Limitations

- **Prices in thousands.** Following the design, catalog prices are shown in thousands of rupiah (`850` = Rp 850.000) with an explanatory note; screen readers get the full amount.
- **Home imagery.** Marketing copy on Home follows the Figma frames (brief R1). Hero, quality and group-order photos are local exports from the Figma file (`public/home/`). Catalog product data is never invented: only API fields are shown.
- **Badges.** "Best seller" / "Seasonal" badges in the design are not provided by the API and are therefore not shown.
- **Out of stock.** A variant is out of stock when `availableForSale` is `false`; it stays selectable (to show it is sold out) but Add to Cart is disabled.
- **Unknown product URLs** render the not-found UI; because the product page streams inside a Suspense boundary, the HTTP status is 200 rather than 404.
- **Delivery slots.** The API accepts free-form delivery time; the UI offers the three slots from the Figma frame (11AM - 2PM, 3PM - 5PM, 6PM - 8PM) and dates from today up to 60 days ahead in the Asia/Jakarta timezone.
- **Phone number.** Validated as an Indonesian mobile number (`08…`, `628…` or `+628…`, spaces and dashes ignored).
- **Delivery fee** is not provided by the API, so only the subtotal is shown.
- **Expired cart.** If the stored cart can no longer be updated, the next Add to Cart starts a new cart.
- **Cart quantity** is shown as `1x` in the cart list and changed in the edit view, as in the Figma frames.
- **Not implemented from the auth frames:** "Forgot password" (no API endpoint) and the marketing opt-in checkbox (no API field). The register password hint states the real rule (5–40 characters) instead of the Figma copy, because the API does not enforce the Figma rules.
- **FAQ, Terms and Privacy** have no designs or content in the brief. FAQ jumps to the footer contact details; Terms and Privacy links point to anchors only.
- **Register API quirk.** The published docs document `first_name` / `last_name`, but the live `/register` endpoint only accepts camelCase `firstName` / `lastName`.
- **Account page** name, email, logout and login-error paths are covered by the throwaway-customer Playwright flow in `tests/e2e/auth-flow.spec.ts`.

## Development Workflow

- **Branching:** one branch per milestone, `feature/assessment-<scope>`, created from the latest `main`. No direct commits to `main`.
- **Commits:** [Conventional Commits](https://www.conventionalcommits.org/) — `<type>(<scope>): <subject>`.
- **Merging:** each milestone is validated (lint, typecheck, tests, build), documented (README + CHANGELOG), pushed, merged into `main` with `--no-ff`, and `main` is pushed and verified.
- **AI-assisted development:** project rules and skills for Cursor live in `.cursor/rules/` and `.cursor/skills/`.

## Project Progress & Milestones

| Milestone                                 | Branch                            | Status    |
| ----------------------------------------- | --------------------------------- | --------- |
| M0 — Repository & tooling setup           | `feature/assessment-setup`        | Completed |
| M1 — Architecture & foundation            | `feature/assessment-architecture` | Completed |
| M2 — Catalog (home, shop, product detail) | `feature/assessment-catalog`      | Completed |
| M3 — Cart, auth, delivery & checkout      | `feature/assessment-cart-auth`    | Completed |
| M4 — UI fidelity & responsive             | `feature/assessment-ui`           | Completed |
| M5 — Testing & QA                         | `feature/assessment-testing`      | Completed |
| M6 — Deployment                           | `feature/assessment-deployment`   | Completed |
| M7 — Final review & submission            | `feature/assessment-final-review` | Completed |
| M8 — Creative motion & interaction polish | `feature/assessment-motion-polish` | In progress (local) |

## Changelog

See [CHANGELOG.md](CHANGELOG.md).
