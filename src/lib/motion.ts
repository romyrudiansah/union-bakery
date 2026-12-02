/** Caps the stagger so a long list does not leave later items waiting. */
export function staggerDelay(index: number): string {
  return `${Math.min(index, 7) * 60}ms`
}
