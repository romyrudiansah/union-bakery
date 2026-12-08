/** Antikode-style 100ms stagger steps; capped so long lists do not wait forever. */
export function staggerDelay(index: number): string {
  return `${Math.min(index, 8) * 100}ms`
}
