---
name: deployment-and-submission
description: Deploy the Next.js app to Vercel, verify production behaviour, and prepare the Antikode submission (README check and English email draft). Use when the user says "deploy", "ship to Vercel", "verify production", or "prepare submission".
---

# Deployment and submission

## Pre-deploy

1. `pnpm build` passes locally.
2. Env vars needed in production are documented in `.env.example` and README (`API_BASE_URL`).
3. `next.config.ts` allows `cdn.shopify.com` images.
4. `git ls-files | rg "\.env"` shows only `.env.example`.

## Deploy (Vercel)

- Preferred: Vercel project linked to the GitHub repo, so pushes to `main` deploy production automatically.
- Set `API_BASE_URL` in Vercel project env (Production + Preview).
- Alternative: `vercel --prod` from the CLI (requires the user to be logged in).

## Verify production (never skip)

1. Open the production URL in the browser tool.
2. Home shows 4 products from the API; Shop lists products; product detail opens via a direct deep link.
3. Unavailable variant disables Add to Cart.
4. Add to cart, edit quantity/wording, remove item.
5. Checkout while logged out redirects to login; after login the checkout completes with a success toast.
6. Browser console has no errors; check at mobile and desktop widths.
7. Check Vercel runtime logs for errors.

## Submission

- README contains: setup, env vars, assumptions, production URL, repository URL.
- Draft a short English reply-all email: thanks, completion confirmation, deployment URL, repository URL, notes/assumptions.
- **Do not send the email.** Hand the draft to the user.
