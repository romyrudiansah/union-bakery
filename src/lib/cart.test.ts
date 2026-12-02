import { describe, expect, it } from "vitest"

import type { Cart } from "@/lib/api/types"

import { describeCartLine, toCartView } from "./cart"

const cart: Cart = {
  id: "gid://shopify/Cart/abc?key=123",
  buyerIdentity: null,
  lines: {
    nodes: [
      {
        id: "line-1",
        quantity: 2,
        attributes: [
          { key: "Cake Wording", value: "Happy Birthday" },
          { key: "Greetings", value: " " },
        ],
        merchandise: {
          id: "variant-24",
          title: "24",
          availableForSale: true,
          price: { amount: "150000.00", currencyCode: "IDR" },
          product: { title: "Es Teler Cake" },
          image: { id: "img", url: "https://cdn.shopify.com/a.jpg", width: 800, height: 600 },
        },
      },
      {
        id: "line-2",
        quantity: 1,
        attributes: [],
        merchandise: {
          id: "variant-default",
          title: "Default Title",
          availableForSale: false,
          price: { amount: "100000.00", currencyCode: "IDR" },
          product: { title: "Donuts" },
          image: null,
        },
      },
    ],
  },
  cost: { subtotalAmount: { amount: 400000, currencyCode: "IDR" } },
}

describe("toCartView", () => {
  it("maps lines, attributes and totals", () => {
    const view = toCartView(cart)

    expect(view.totalQuantity).toBe(3)
    expect(view.subtotal).toBe(400000)
    expect(view.lines[0]).toMatchObject({
      productTitle: "Es Teler Cake",
      sizeLabel: "24 cm",
      unitPrice: 150000,
      lineTotal: 300000,
      cakeWording: "Happy Birthday",
      greetingCard: null,
    })
    expect(view.lines[1]).toMatchObject({ sizeLabel: null, available: false, image: null })
  })
})

describe("describeCartLine", () => {
  it("combines the size with the optional messages", () => {
    expect(
      describeCartLine({ sizeLabel: "20 cm", cakeWording: "Happy Birthday", greetingCard: null }),
    ).toBe("20 cm with cake wording")
    expect(
      describeCartLine({ sizeLabel: "20 cm", cakeWording: "Hi", greetingCard: "Love you" }),
    ).toBe("20 cm with cake wording & greeting card")
  })

  it("capitalises the summary when there is no size and is empty without details", () => {
    expect(describeCartLine({ sizeLabel: null, cakeWording: null, greetingCard: "Hi" })).toBe(
      "With greeting card",
    )
    expect(describeCartLine({ sizeLabel: null, cakeWording: null, greetingCard: null })).toBe("")
  })
})
