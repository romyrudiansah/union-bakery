import "vitest"
import type { AxeMatchers } from "vitest-axe/matchers"

declare module "vitest" {
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  interface Matchers extends AxeMatchers {}
}
