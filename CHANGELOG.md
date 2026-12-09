# Changelog

All notable changes to this project are documented here.
Format based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/); entries are grouped by milestone.

## [Unreleased]

## [Milestone 8] - 2026-12-08

Branch: `feature/assessment-motion-polish`

### Added

- Cart drawer views (`cart` / `edit` / `delivery` / `success`) enter with a short slide-fade; checkout success shows a branded thank-you panel with Continue shopping.
- Add to cart shows a brief “Added” pulse before the drawer opens; quantity ticks and variant tiles soft-pop on change.
- Hero CTAs (Shop cakes / Group orders), signature card stagger, and a soft blurred army scrim on the home header when scrolled.
- Product gallery keyboard arrows and swipe; optional wording/greeting fields expand with a height transition.
- Mobile nav Menu/X toggle, staggered link rise, and `aria-current` for the active route.
- Antikode work-page motion language: clip-path media reveals with nested image zoom, 10px fade-up, 100ms stagger, and longer hover zoom easing (`RevealMedia`).
- Delivery form fields and the checkout button rise in one after another, matching the staggered cart line items.
- Footer columns, links and the copyright bar cascade in left-to-right and top-to-bottom each time the footer enters the viewport (`RevealGroup`), like the Antikode footer.
- Product card titles draw an underline in from the left when the card is hovered or focused and retract it to the right on leave (`card-underline`).

### Fixed

- Product image hover in the shop no longer stutters: the entrance zoom runs on a wrapper, so the image's own hover transform transitions smoothly.
- The footer copyright bar never became visible because a negative observer margin was taller than the bar pinned to the page bottom.
- Group order and product gallery image hovers snapped instead of easing: Tailwind v4 `scale-*` sets the `scale` property, while `hover-media-zoom` only transitioned `transform`.
- Home hero and "Union made" images collapsed to 0px height: an unlayered `.reveal-media { position: relative }` rule overrode the `absolute inset-0` utility. Position and overflow are now utilities on `RevealMedia`, so callers can override them.
- The "Union made" caption stayed frozen at ~93% opacity on tablet: its `overflow-hidden` section became the `view()` scroller, so the scroll-driven fade never progressed. The section now uses `overflow-clip`.
- Signature cards peeking from the edge of the tablet carousel (768px / 1024px) stayed blank because less than 18% was visible. `RevealMedia` now reveals on any visible sliver.

### Changed

- Delivery form callbacks are `onSuccess` / `onRequiresAuth` so the drawer can keep the success view open after checkout.
- Resumed checkout after login opens the cart success panel on the home page.

## [Unreleased — earlier]

### Added

- Group Order and FAQ scroll smoothly to their sections. The motion is skipped when `prefers-reduced-motion` is set.
- Motion for the animation bonus: pages fade in on navigation, the hero and quality photos drift in, home sections reveal on scroll, shop cards stagger in, the product gallery crossfades, nav underlines grow, and the cart count pops when an item is added. Cake photos zoom on hover with the same ease as the group-order image. On the home page the header stays fixed and picks up the army bar once the page scrolls. Motion is skipped when `prefers-reduced-motion` is set.

### Changed

- Removed the shadcn `dark:` utilities and locked the document to `color-scheme: light`, so the OS dark theme no longer restyles buttons, fields, or the calendar.
- Tablet (`lg`, 1024px) no longer uses the 1440px desktop frame. Signature cakes keep the horizontal scroll used on smaller screens, the footer stays at two columns, the shop stays at three, and the hero, group-order block and product gallery use intermediate sizes until `xl`.
- Autofilled inputs no longer cover the paper background with the card colour. Chrome's autofill paint is clipped to the text so the field stays transparent.

### Fixed

- Raised the mobile menu button and the Add to cart button to a 44px tap target.

### Documentation

- The tablet requirement now covers 768px and the `lg` breakpoint (1024px). The desktop frame starts at `xl`.
- Removed the submission email draft (`docs/submission-email.md`) from the repository.
- `docs/react-deep-dive.md` is a personal local note and is listed in `.gitignore`.

## [Milestone 7] - 2026-12-02

Branch: `feature/assessment-final-review`

### Documentation

- Final requirement audit: every Must/Should/Could item in `docs/requirements.md` is Completed. README caching note corrected (one product page is prerendered, not four) and the Node engine note matches `24.x`.
- Submission email draft added at `docs/submission-email.md`. It was not sent.

## [Milestone 6] - 2026-12-02

Branch: `feature/assessment-deployment`

### Added

- Production deployment on Vercel linked to `romyrudiansah/union-bakery`, with `API_BASE_URL` set for Production, Preview and Development.

### Fixed

- Vercel production builds failed with `API_BASE_URL is not configured`; the variable is now set in the project.
- Build-time `429 Too Many Requests` risk reduced further: product-page prerender limited to one handle, static generation concurrency set to 1, and page retries raised to 3.

### Changed

- Deployment protection (Vercel Authentication) disabled so the production URL is publicly reachable for assessment review.

## [Unreleased]

### Added

- Playwright `auth-flow` spec that registers a throwaway customer mid-checkout, asserts the order toast, then covers the account page, logout, login and invalid credentials — without needing stored `E2E_*` credentials.

### Fixed

- Registration always failed with "First Name Required!" / "Last Name Required!" because the live `/register` API expects camelCase `firstName` / `lastName`, while the published docs (and our client) used snake_case.
- Browser autofill painted a pale blue background on underlined form fields; autofilled inputs now keep the card background colour.
- Buttons, links, select triggers/options and other clickable controls now use a pointer cursor; disabled controls use `not-allowed`.

### Changed

- `docs/requirements.md` statuses and paths updated to match the verified implementation (`/shop/[handle]`, `src/lib/home-content.ts`).
- Home hero, quality and group-order images now use local Figma exports in `public/home/` instead of Shopify CDN stand-ins.

## [Milestone 5] - 2026-12-02

Branch: `feature/assessment-testing`

### Added

- Playwright end-to-end specs against the real API (`tests/e2e/`): home/shop/product/navigation/404 smoke tests, sold-out size on the product page, guest cart flow (add with cake wording, edit quantity, remove), guest checkout redirect to `/login?next=checkout` with saved delivery details, and an authenticated checkout-resume spec that is skipped unless `E2E_EMAIL` / `E2E_PASSWORD` are set.
- axe (WCAG 2.0/2.1 A + AA) scans on home, shop, product, login, register, the not-found page and the open cart drawer (cart and delivery views); specs also fail on browser console errors.
- QA spec checking horizontal overflow at 360/768/1024/1280/1440 px on the main routes, the preloaded hero image and `sizes` on every responsive image.
- Unit tests for the cart Server Actions, `completeCheckout` / pending-checkout parsing, session cookie options, the current-cart loader, register and logout, and login edge cases (best-effort cart linking, expired session during resume, invalid input).
- Component tests for the header cart button, cart line item, cart line editor and the login form outcomes (account redirect, completed order, failed resume reopening the delivery step).

### Changed

- The delivery form (calendar, time select, `date-fns`) is lazy-loaded when the delivery step opens; JavaScript transferred on first load dropped from about 262 KB to 222 KB (compressed) on home and shop.
- Playwright runs in the `Asia/Jakarta` time zone so delivery dates match the server-side validation.

### Fixed

- `pnpm build` could fail with `429 Too Many Requests` while prerendering product pages, because parallel workers exceeded the API read limit. Static generation now runs in one worker with low concurrency and retries a failed page.
- The server logged `blocking-prerender-current-time` because delivery-date validation read the current time before any request data. The checkout action and the pending-checkout reader now defer to request time with `connection()`.

## [Milestone 4] - 2026-12-02

Branch: `feature/assessment-ui`

### Added

- Logo-only header for `/login` and `/register` (army-green logo variant), matching the auth frames.
- Password visibility toggle (`aria-pressed`) and a password rule hint on register.
- Shared underlined field styles for login, register and delivery details.
- `describeCartLine` summary ("20 cm with cake wording & greeting card") for cart lines.
- Component tests for the cart drawer (empty state, view switching, `Escape` and focus return, axe), the delivery form (linked errors, no checkout on invalid input, axe) and the password field; unit tests for `describeCartLine`.

### Changed

- Cart drawer follows the Figma frames: "Cart" title with the prices note, `1x` quantity, Edit/Remove text buttons, dashed separators, white subtotal footer and a "Choose delivery time" button; full screen on mobile, 382 px on desktop, textured paper background and a full slide-in transition.
- Edit cart view: product title heading, "Back" button, quantity stepper with the live line price and an "Update" button (inline on desktop, pinned to the bottom on mobile).
- Delivery details: underlined date / time / phone fields, Figma time slots (11AM - 2PM, 3PM - 5PM, 6PM - 8PM), today/selected calendar styling, brown selected time option, U+Rewards phone hint and a "Proceed to checkout" button.
- Login and register pages use stacked white cards with the Figma copy; register asks for email and password before first and last name.
- Quantity stepper uses army-green circular buttons with 44 px touch targets and the display font for the value.
- Default button hover darkens to army-dark instead of fading to 80 % opacity.
- Shop grid has 3 columns on tablet; the home carousel shows 80 % wide cards on mobile; the PDP size picker uses 2 columns on mobile and the gallery is 4:3 on tablet.
- Navigation and footer links underline on hover; mobile menu and cart buttons have larger tap targets.
- Account and not-found pages use the shared button styles; the not-found title is the page `h1`.
- Animations and transitions are disabled when `prefers-reduced-motion: reduce` is set.

### Fixed

- The cart drawer did not return focus to the control that opened it after closing.
- The FAQ link pointed to a missing `/#faq` section; it now jumps to the footer contact details.
- Mobile menu links had no visible focus style.

### Removed

- Inline quantity stepper in the cart list (quantity is edited in the edit view, as in the design).

### Documentation

- README: M4 status, UI & accessibility architecture notes, updated delivery-slot, cart quantity, auth-frame and FAQ assumptions; M4 marked completed.
- Requirements: delivery time examples use the Figma slots.

## [Milestone 3] - 2026-12-01

Branch: `feature/assessment-cart-auth`

### Added

- Cart API layer (`create-cart`, `cart-line-add`, `get-cart`, `update-cart-line`, `remove-cart-item`, `update-cart-buyer-identity`, `checkout`) and auth API layer (`login`, `register`, `customer`).
- Server Actions for add/update/remove cart lines, checkout, login, register and logout, returning typed `ActionResult`s.
- Cart drawer (382 px on desktop, full width on mobile) with line items, debounced quantity stepper, edit view for cake wording / greeting card / quantity, remove, subtotal and an empty state.
- Header cart button with item count, streamed from the server cart.
- Delivery details view: date picker (today to +60 days), time slot select and phone number, validated with zod.
- Checkout success toast; guests are redirected to login and the checkout resumes automatically after login or registration (pending details kept in an httpOnly cookie).
- Login (`/login`), register (`/register`) and account (`/account`) pages with field-level and API error messages.
- PDP Add to Cart is wired to the cart and opens the drawer with a confirmation toast.
- shadcn calendar, popover and select primitives.
- Tests for cart mapping, delivery date rules, checkout action (guest and logged-in paths) and login with checkout resume.

### Changed

- GET reads retry up to four times after a `429`, because parallel prerendering exceeded the read limit.
- Auth cookie falls back to a 30-day lifetime when the API expiry is missing or invalid.

### Documentation

- README: cart, checkout resume and account architecture, new folders, delivery/phone/fee assumptions, and M3 marked completed.

## [Milestone 2] - 2026-12-01

Branch: `feature/assessment-catalog`

### Added

- Home page: hero, "Our signature cakes" with the first 4 products from the API (scrollable carousel on mobile, 4-column grid on desktop), "Union made is well made" and "Group order" sections.
- Shop page listing all products in a 2/4-column grid with the "prices in thousands" note.
- Product detail page (`/shop/[handle]`): breadcrumb, image gallery, size picker with sold-out state, cake wording (max 50) and greeting card (max 100) fields, terms & conditions, and a sticky quantity + Add to Cart bar.
- Add to Cart is disabled (labelled "Sold out") when the selected variant has `availableForSale: false`.
- Cached product reads (`getProducts`, `getProductByHandle`) with `"use cache"`, `cacheLife` and `cacheTag`; product metadata and Open Graph image.
- Skeletons (`loading.tsx`, Suspense fallbacks), empty states, a route error boundary with retry, and a branded not-found page.
- `addToCartSchema` (zod) shared by the PDP form and the upcoming cart Server Action.
- Tests for DTO mapping, validation, retry behaviour, price formatting and the PDP form (sold-out state, price per size, submit payload, axe).

### Changed

- `apiFetch` retries GET requests up to twice after a `429`, so builds and cache misses survive the API's per-second rate limits.
- Only four product pages are prerendered at build time; the rest render on demand and are cached.

### Documentation

- README: architecture notes on caching, rate limits and domain mapping, updated folder structure, and an Assumptions & Known Limitations section.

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
