---
name: ui-implementation
description: Implement a Figma frame (Home, Shop, Product Detail, Cart drawer, Delivery date, Login, Register) as Next.js + shadcn/ui + Tailwind components for the Antikode cake shop. Use when the user shares a Figma URL/node, says "implement this design", "slice this", or asks to match a screen to Figma.
---

# UI implementation (Figma to Next.js)

## Inputs

- Figma file: `ARSbJW1evWQUBUXSnEasJc` (see `docs/requirements.md` for the URL). Desktop frames sit on the top row, mobile frames on the bottom row.
- Existing tokens in `src/app/globals.css` and primitives in `src/components/ui/`.

## Steps

1. **Get the design**
   - Preferred: Figma MCP `get_design_context` / `get_screenshot` for the node (load the Figma design-to-code skill first).
   - Fallback (MCP unavailable): open the public Figma URL in the browser tool, zoom to the frame, screenshot desktop and mobile.
2. **Map to existing pieces** before writing code: list which tokens, shadcn primitives, and feature components already cover the frame. Reuse first.
3. **Add missing primitives** with `pnpm dlx shadcn@latest add <name>`.
4. **Build components** in `src/components/<feature>/`:
   - Server Component by default; client only for interactivity.
   - Mobile-first Tailwind classes, then `md:` / `lg:` for larger layouts.
   - Hardcoded copy lives in `src/content/`, not inline in JSX, when it is page content.
5. **Wire states**: loading skeleton, empty state, error state, disabled state.
6. **Verify**: run `pnpm dev`, compare against Figma at 360 and 1440 widths using the browser tool, and do a keyboard pass.
7. Run `pnpm lint && pnpm typecheck`.

## Checklist

- [ ] Semantic landmarks and heading order
- [ ] `next/image` with `alt` and `sizes`
- [ ] Focus-visible styles on all interactive elements
- [ ] No horizontal scroll at 360px
- [ ] No hex values outside `globals.css`
