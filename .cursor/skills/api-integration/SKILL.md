---
name: api-integration
description: Wire a Natron API endpoint (products, cart, auth, checkout) into the Next.js app through the server-only API client and Server Actions, with typed DTOs, zod validation, and loading/error/empty states. Use when the user says "wire endpoint", "connect to API", "fetch products", "submit cart/checkout", or a component needs API data.
---

# API integration

API docs: `https://api-natron.antikode.dev/docs`. Base URL from `API_BASE_URL`.

## Steps

1. **Read the endpoint contract** in the docs: method, body, auth header, rate limit, success and error shapes.
2. **Types**: add or extend DTOs in `src/lib/api/types.ts`. Reuse shared shapes (`Money`, `Cart`, `CartLine`, `Product`).
3. **Client function**: add a function in the matching module (`products.ts`, `cart.ts`, `auth.ts`) that calls `apiFetch<T>(path, options)`.
   - Public reads: wrap in a function marked `"use cache"` with `cacheLife("hours")` and `cacheTag("products")` (Cache Components).
   - Per-user calls: uncached, with `token` from the session; render their consumers inside `<Suspense>`.
4. **Server Action** (mutations only) in `src/actions/<feature>.ts`:
   - `"use server"`, validate input with a zod schema from `src/lib/validation.ts`.
   - Call the client function inside `try/catch`, convert `ApiError` with `toActionFailure()`.
   - Update cookies via `src/lib/session.ts` when needed, then call `refresh()` from `next/cache`.
   - Return `ActionResult<T>`; never throw to the client except `redirect()`.
5. **UI states**: skeleton (`loading.tsx` or `Skeleton`), empty state, error message from `ActionResult.error`, pending state via `useTransition`/`useActionState`.
6. **Tests**: unit test the client function with a mocked `fetch` (success + error envelope + 429).

## Gotchas

- Cart IDs include `?key=...`; keep them intact.
- `/update-cart-line` wraps the cart in `data.cartLinesUpdate.cart`; `/get-cart` wraps it in `data.cart`. Normalize in `cart.ts`.
- Rate limits are tight: never call mutations in loops or on every keystroke.
- Code `6` means the token is invalid: clear the session cookie and ask the user to log in again.
