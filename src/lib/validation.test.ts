import { describe, expect, it } from "vitest"

import { addToCartSchema, CAKE_WORDING_MAX } from "./validation"

describe("addToCartSchema", () => {
  it("drops empty optional messages", () => {
    const result = addToCartSchema.parse({
      variantId: "v1",
      quantity: 1,
      cakeWording: "   ",
      greetingCard: "",
    })
    expect(result).toEqual({ variantId: "v1", quantity: 1 })
  })

  it("rejects wording longer than the limit", () => {
    const result = addToCartSchema.safeParse({
      variantId: "v1",
      quantity: 1,
      cakeWording: "x".repeat(CAKE_WORDING_MAX + 1),
    })
    expect(result.success).toBe(false)
  })

  it("rejects a quantity below one", () => {
    expect(addToCartSchema.safeParse({ variantId: "v1", quantity: 0 }).success).toBe(false)
  })
})
