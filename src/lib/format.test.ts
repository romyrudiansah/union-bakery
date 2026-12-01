import { describe, expect, it } from "vitest"

import { formatPrice } from "./format"

describe("formatPrice", () => {
  it("formats IDR strings without decimals", () => {
    expect(formatPrice("850000.0", "IDR")).toBe("Rp 850.000")
  })

  it("accepts numeric amounts", () => {
    expect(formatPrice(1500000)).toBe("Rp 1.500.000")
  })

  it("returns an empty string for invalid amounts", () => {
    expect(formatPrice("not-a-number")).toBe("")
  })
})
