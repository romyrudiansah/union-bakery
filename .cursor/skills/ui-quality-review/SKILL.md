---
name: ui-quality-review
description: Audit and fix a page or component for responsive layout (360/768/1024/1280/1440) and accessibility (semantic HTML, keyboard, ARIA, contrast, axe). Use when the user says "check responsive", "fix mobile", "a11y check", "accessibility audit", or before merging UI work.
---

# UI quality review (responsive + accessibility)

## Responsive pass

1. Start `pnpm dev` and open the page in the browser tool.
2. Emulate widths 360, 768, 1024, 1280, 1440 (`Emulation.setDeviceMetricsOverride`), screenshot each, then clear the override.
3. Compare mobile and desktop against the Figma frames. Tablet has no frame: it must look intentional (no stretched mobile layout, no cramped desktop layout).
4. Check: no horizontal scroll, readable line lengths, tap targets >= 44px on mobile, images keep aspect ratio, drawers fit the viewport.

## Accessibility pass

1. Run axe: `pnpm test:e2e` (page scans) or a component test with `vitest-axe`.
2. Keyboard: Tab through the page; every control is reachable, focus is visible, order matches the visual order.
3. Dialogs/drawers: focus moves in, is trapped, `Escape` closes, focus returns to the trigger.
4. Forms: labels, `aria-invalid`, error text linked with `aria-describedby`, submit feedback announced.
5. Landmarks and a single `<h1>`; icon-only buttons have `aria-label`.

## Output

List findings as: location, issue, severity (blocker/major/minor), fix applied or proposed. Fix blockers and majors before merging.
