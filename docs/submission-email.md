# Submission email (draft — not sent)

Reply-all to the Antikode assessment thread. Do not send until the candidate approves the wording.

---

**Subject:** Antikode Frontend Developer Test — Union Bakery

Hello,

Thank you for the opportunity to complete the Frontend Developer Test. The cake shop is finished and deployed.

- **Live site:** https://union-bakery-three.vercel.app
- **Repository:** https://github.com/romyrudiansah/union-bakery

The app is a Next.js App Router (16) + TypeScript + Tailwind CSS + shadcn/ui storefront. The browser never calls the API directly: Server Components and Server Actions talk to `https://api-natron.antikode.dev/api`, and the access token, cart id and pending checkout live in httpOnly cookies.

What is covered:

- Home (Figma copy and imagery, plus four products from the API), Shop, and product detail with size selection. Add to Cart is disabled when the selected variant is not available for sale.
- Cart drawer: add, edit quantity, cake wording, greeting card, and remove.
- Delivery date, time slot and phone number, then checkout with a success toast and no checkout page.
- Guests are sent to login; after login or registration the saved delivery details are submitted automatically.
- Desktop and mobile layouts, keyboard access, and axe checks on the main screens.

Assumptions worth flagging:

- A variant is treated as out of stock when `availableForSale` is false. The API has no stock quantity.
- "Best seller" / "Seasonal" badges are in the design but not in the API, so they are not shown.
- The live `/register` endpoint accepts `firstName` / `lastName`. The published docs list snake_case, which the API rejects.
- Forgot password and the marketing opt-in are not implemented; there is no matching API.
- Delivery fee is not returned by the API, so the cart shows the subtotal only.
- FAQ, Terms and Privacy have no content in the brief. FAQ jumps to the footer contact; the legal links are anchors only.
- Unknown product URLs show the not-found screen. Because the page streams inside Suspense, the HTTP status is 200.

Setup, environment variables and the full assumption list are in the repository README.

Thank you again,
Romy Rudiansah
