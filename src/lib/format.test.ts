import { describe, expect, it } from "vitest"

import { formatPrice, formatPriceInThousands } from "./format"

describe("formatPriceInThousands", () => {
  it("drops three zeros like the catalog design", () => {
    expect(formatPriceInThousands("850000.0")).toBe("850")
  })

  it("groups values of a million or more", () => {
    expect(formatPriceInThousands(1250000)).toBe("1.250")
  })

  it("returns an empty string for invalid amounts", () => {
    expect(formatPriceInThousands("")).toBe("")
  })
})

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
