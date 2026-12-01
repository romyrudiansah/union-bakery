---
name: frontend-testing
description: Write and run Vitest + Testing Library unit/component tests and Playwright + axe E2E specs for the cake shop. Use when the user asks to "test X", "add a spec", "add E2E", or after implementing a feature that needs coverage.
---

# Frontend testing

## Unit / component (Vitest)

1. Create `<Module>.test.ts(x)` next to the module.
2. Pure logic: test inputs/outputs directly (formatters, schemas, envelope parsing, error mapping).
3. Server-only API functions: `vi.stubGlobal("fetch", vi.fn())` and return `new Response(JSON.stringify(body), { status })`. Cover success, error envelope, and 429.
4. Components: `render()` from `@testing-library/react`, interact with `userEvent.setup()`, query by role/label.
5. Interactive components: `expect(await axe(container)).toHaveNoViolations()` with `vitest-axe`.
6. Run: `pnpm test` (watch: `pnpm test:watch`).

## E2E (Playwright)

1. Specs in `tests/e2e/<flow>.spec.ts`.
2. Use `test.describe.configure({ mode: "serial" })` for flows that mutate the cart (API rate limits).
3. Authenticated flows read `process.env.E2E_EMAIL` / `E2E_PASSWORD`; `test.skip(!email, "...")` when unset.
4. Add `const results = await new AxeBuilder({ page }).analyze(); expect(results.violations).toEqual([])` per page.
5. Run: `pnpm test:e2e` (first time: `pnpm exec playwright install chromium`).

## Reporting

- Paste the actual pass/fail summary. Never report a skipped or unrun suite as passing.
