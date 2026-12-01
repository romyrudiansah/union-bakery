import { describe, expect, it } from "vitest"

import type { ProductDetail, ProductSummary } from "@/lib/api/types"

import { getDefaultVariant, toProduct, toProductDetail } from "./catalog"

const variant = (id: string, title: string, available: boolean, amount = "700000.0") => ({
  id,
  title,
  availableForSale: available,
  selectedOptions: [{ name: "Size", value: title }],
  price: { amount, currencyCode: "IDR" },
})

const detail = (variants: ProductDetail["variants"]["nodes"]): ProductDetail => ({
  id: "gid://shopify/Product/1",
  title: "Classic Birthday Cake",
  description: "  Vanilla sponge  ",
  variants: { nodes: variants },
  options: [{ name: "Size", optionValues: [] }],
  images: {
    nodes: [{ id: "img-1", url: "https://cdn.shopify.com/a.jpg", width: 100, height: 100 }],
  },
})

describe("toProduct", () => {
  it("maps the summary price and first preview image", () => {
    const summary: ProductSummary = {
      id: "p1",
      title: "Es Teler Cake",
      handle: "es-teler-cake",
      priceRange: { maxVariantPrice: { amount: "700000.0", currencyCode: "IDR" } },
      media: {
        nodes: [
          { id: "m0", previewImage: null },
          {
            id: "m1",
            previewImage: { id: "i1", url: "https://cdn.shopify.com/x.jpg", width: 10, height: 10 },
          },
        ],
      },
    }

    expect(toProduct(summary)).toEqual({
      id: "p1",
      handle: "es-teler-cake",
      title: "Es Teler Cake",
      price: 700000,
      currencyCode: "IDR",
      image: { url: "https://cdn.shopify.com/x.jpg", width: 10, height: 10, alt: "Es Teler Cake" },
    })
  })
})

describe("toProductDetail", () => {
  it("labels numeric sizes in centimetres and keeps availability", () => {
    const view = toProductDetail(
      detail([variant("v18", "18", true), variant("v20", "20", false)]),
      "birthday-cake",
    )

    expect(view.optionName).toBe("Size")
    expect(view.description).toBe("Vanilla sponge")
    expect(view.variants).toEqual([
      expect.objectContaining({ id: "v18", label: "18", unit: "cm", available: true }),
      expect.objectContaining({ id: "v20", label: "20", unit: "cm", available: false }),
    ])
  })

  it("hides the option picker for single default variants", () => {
    const view = toProductDetail(detail([variant("v1", "Default Title", true)]), "donuts")
    expect(view.optionName).toBeNull()
  })
})

describe("getDefaultVariant", () => {
  it("prefers the first available variant", () => {
    const { variants } = toProductDetail(
      detail([variant("a", "20", false), variant("b", "24", true)]),
      "x",
    )
    expect(getDefaultVariant(variants)?.id).toBe("b")
  })

  it("falls back to the first variant when everything is sold out", () => {
    const { variants } = toProductDetail(detail([variant("a", "20", false)]), "x")
    expect(getDefaultVariant(variants)?.id).toBe("a")
  })
})
