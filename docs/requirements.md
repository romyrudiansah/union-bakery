# Requirements — Antikode Frontend Developer Test

Source: [Antikode - Frontend Developer Test brief](https://fcn.sg.larksuite.com/docx/WUeXdmjsbogSSqxfKoXllKlUgeg) (read on 2026-12-01).

- **Project:** Cake E-commerce Website — browse products, manage a shopping cart, complete a checkout flow.
- **Deadline:** 2026-12-06 18:00 WIB.
- **Figma:** <https://www.figma.com/design/ARSbJW1evWQUBUXSnEasJc/AK---Developer-Test?node-id=61-7613>
- **API docs:** <https://api-natron.antikode.dev/docs> (base URL `https://api-natron.antikode.dev/api`)

## Required tech stack (from the brief)

1. Next.js App Router >= 15
2. Tailwind CSS
3. shadcn/ui
4. TypeScript

## Figma frames

Desktop and mobile versions of: Home, Shop, Product Detail, Add to Cart (cart drawer), Edit Cart, Choose Delivery Date (3 states), Login, Register. No tablet frames.

## Requirement matrix

Priority: **Must** = explicit brief requirement, **Should** = listed evaluation criterion / bonus, **Could** = engineering nice-to-have.
Status values: `Planned`, `In Progress`, `Completed` (verified), `Blocked`.

| ID  | Requirement                                                                      | Priority | Approach                                                                                                                 | Acceptance criteria                                                                                | Test                 | Status      |
| --- | -------------------------------------------------------------------------------- | -------- | ------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------- | -------------------- | ----------- |
| R1  | Home page is hardcoded except a product section showing 4 products from the API  | Must     | RSC fetches `GET /all-products`, renders first 4; other sections from `src/lib/home-content.ts` (Figma copy only)        | Exactly 4 API products shown with image, title, price                                              | E2E                  | Completed   |
| R2  | Product detail page; "Add to Cart" disabled when stock is 0                      | Must     | `/shop/[handle]` via `GET /product/:slug`; variant selector; disabled when selected variant `availableForSale === false` | Unavailable variant disables the button with a visible "Out of stock" note                         | Unit + E2E           | Completed   |
| R3  | Add products to the cart, with cake wording and greeting card message            | Must     | Server Action: `POST /createCart` (no cart) or `POST /cart-line-add`; cartId in httpOnly cookie                          | Item appears in cart drawer with wording/greeting                                                  | E2E                  | Completed   |
| R4  | Update cart items: remove, update quantity, edit wording/greeting                | Must     | Server Actions: `POST /update-cart-line`, `POST /remove-cart-item`                                                       | Quantity/wording persist after reload; removed item disappears; subtotal updates                   | E2E                  | Completed   |
| R5  | Collect delivery date, delivery time, phone number before checkout               | Must     | Delivery form in cart drawer (calendar + time slot + phone), zod validation                                              | Checkout blocked until all three are valid; errors shown inline                                    | Unit                 | Completed   |
| R6  | Checkout shows a success toast; no dedicated checkout page                       | Must     | Server Action: `POST /update-cart-buyer-identity` then `POST /checkout`; `sonner` toast                                  | Success toast shown; cart cleared                                                                  | E2E (auth)           | Completed   |
| R7  | User registration and login                                                      | Must     | `/register`, `/login` pages; Server Actions `POST /register`, `POST /login`; token in httpOnly cookie                    | User can register, log in, and log out; API errors shown per field                                 | E2E                  | Completed   |
| R8  | Checkout requires login; redirect to login, then continue checkout automatically | Must     | Pending checkout stored in httpOnly cookie; login action resumes checkout                                                | Logged-out checkout redirects to `/login`; after login checkout completes without re-entering data | E2E                  | Completed   |
| R9  | Styling follows Figma for desktop and mobile                                     | Must     | Tailwind tokens from Figma, mobile-first layouts                                                                         | Desktop and mobile match Figma closely; no horizontal scroll                                       | Manual + screenshots | Completed   |
| R10 | Public deployment, public repo, README with setup, env vars, assumptions         | Must     | Vercel, GitHub public repo                                                                                               | Public URL works; README complete                                                                  | Manual               | In Progress |
| S1  | Shop page listing products                                                       | Should   | `/shop` RSC with all products (Figma frame)                                                                              | All API products listed                                                                            | E2E                  | Completed   |
| S2  | Accessibility: semantic HTML, keyboard navigation, basic ARIA                    | Should   | See `.cursor/rules/accessibility.mdc`                                                                                    | No axe violations on key pages; full keyboard flow                                                 | axe + manual         | Completed   |
| S3  | Skeleton loaders / loading states                                                | Should   | `loading.tsx`, `Skeleton`, pending buttons                                                                               | Every async view has a loading state                                                               | Manual               | Completed   |
| S4  | Meaningful empty states                                                          | Should   | Empty cart, no products                                                                                                  | Empty states have copy and a call to action                                                        | Manual               | Completed   |
| S5  | Clear feedback for user actions                                                  | Should   | Toasts, pending states                                                                                                   | Every mutation gives feedback                                                                      | Manual               | Completed   |
| S6  | Graceful API error handling with friendly messages                               | Should   | `ApiError` + `getErrorMessage`, `error.tsx`                                                                              | 400/401/429/500 produce friendly messages                                                          | Unit                 | Completed   |
| S7  | Edge cases (rate limit, expired token, invalid cart)                             | Should   | Clear session on code 6, reset invalid cart cookie, disable controls while pending                                       | No crashes on these paths                                                                          | Unit + manual        | Completed   |
| C1  | Tablet layout (own design)                                                       | Could    | Intermediate breakpoints                                                                                                 | Intentional layout at 768–1023px                                                                   | Manual               | Completed   |
| C2  | Subtle transitions/animations                                                    | Could    | Tailwind transitions, `motion-safe`                                                                                      | Respects reduced motion                                                                            | Manual               | Completed   |
| C3  | Logout and customer name in header                                               | Could    | Account link in header; name + logout on `/account` via `GET /customer`                                                  | Name visible when logged in                                                                        | Manual               | Completed   |

## Notes from the brief

- "Responsive mobile design is a nice-to-have" (Rules) conflicts with "Desktop and mobile layouts are required" (Evaluation). We treat mobile as **required**.
- "Do hardcode content where not provided by API."

## Assumptions

- **Stock 0** — the API has no stock quantity field. A variant with `availableForSale: false` is treated as stock 0. Verified examples: `birthday-cake` size 20, `nutella-ferrero` size 20, `red-velvet-pie` size 26.
- **Catalog data** comes only from the API. Product badges ("Best seller" / "Seasonal") exist in Figma but not in the API, so they are not shown.
- **Home marketing sections** (hero / quality / group order) keep Figma copy as required by R1; product cards on Home still come from the API.
- **Register body** — published API docs list `first_name` / `last_name`, but the live API only accepts camelCase `firstName` / `lastName`.
- **Delivery time** is sent as the selected time-slot label (the Figma slots `"11AM - 2PM"`, `"3PM - 5PM"`, `"6PM - 8PM"`); **delivery date** as `YYYY-MM-DD`.
- After a successful checkout the cart cookie is cleared so the user starts with a new cart.
- Cart lines are associated with the customer (`/update-cart-buyer-identity`) right before checkout.

## API summary

| Endpoint                      | Method | Auth     | Rate limit |
| ----------------------------- | ------ | -------- | ---------- |
| `/all-products`               | GET    | —        | 3 / 1 s    |
| `/product/:slug`              | GET    | —        | 3 / 1 s    |
| `/register`                   | POST   | —        | 3 / 10 s   |
| `/login`                      | POST   | —        | 3 / 10 s   |
| `/customer`                   | GET    | required | 3 / 1 s    |
| `/createCart`                 | POST   | optional | 3 / 5 s    |
| `/cart-line-add`              | POST   | —        | 3 / 5 s    |
| `/get-cart`                   | POST   | —        | 3 / 1 s    |
| `/update-cart-buyer-identity` | POST   | required | 3 / 5 s    |
| `/update-cart-line`           | POST   | —        | 3 / 2 s    |
| `/checkout`                   | POST   | required | 3 / 2 s    |
| `/remove-cart-item`           | POST   | —        | 3 / 2 s    |

Error envelope: `{ success: false, message, code, errors? }` with codes `0` (500), `2` (429), `3` (400 invalid input), `4` (email taken), `5` (invalid credentials), `6` (401 not authenticated).
