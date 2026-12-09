/** Antikode-style 100ms stagger steps; capped so long lists do not wait forever. */
export function staggerDelay(index: number): string {
  return `${Math.min(index, 8) * 100}ms`
}

/** Cascades across groups (e.g. footer columns) and then down the items inside each group. */
export function cascadeDelay(group: number, index: number): string {
  return `${group * 120 + index * 80}ms`
}
