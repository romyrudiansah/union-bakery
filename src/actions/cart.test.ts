import { beforeEach, describe, expect, it, vi } from "vitest"

import type { Cart } from "@/lib/api/types"

const cartApi = vi.hoisted(() => ({
  addCartLine: vi.fn(),
  createCart: vi.fn(),
  removeCartLine: vi.fn(),
  updateCartLine: vi.fn(),
}))
const session = vi.hoisted(() => ({
  getAuthToken: vi.fn(),
  getCartId: vi.fn(),
  setCartId: vi.fn(),
}))
const nextCache = vi.hoisted(() => ({ refresh: vi.fn() }))

vi.mock("next/cache", () => nextCache)
vi.mock("@/lib/api/cart", () => cartApi)
vi.mock("@/lib/session", () => session)

const { addToCartAction, removeCartLineAction, updateCartLineAction } = await import("./cart")
const { API_ERROR_CODE, ApiError } = await import("@/lib/api/errors")

const apiCart: Cart = {
  id: "gid://shopify/Cart/new?key=abc",
  buyerIdentity: null,
  lines: {
    nodes: [
      {
        id: "line-1",
        quantity: 1,
        attributes: [{ key: "Cake Wording", value: "Happy Birthday" }],
        merchandise: {
          id: "variant-18",
          title: "18",
          availableForSale: true,
          price: { amount: "600000.00", currencyCode: "IDR" },
          product: { title: "Birthday Cake" },
          image: null,
        },
      },
    ],
  },
  cost: { subtotalAmount: { amount: "600000.00", currencyCode: "IDR" } },
}

const invalidInputError = () =>
  new ApiError({ status: 400, code: API_ERROR_CODE.INVALID_INPUT, message: "Cart not found" })
const rateLimitError = () =>
  new ApiError({ status: 429, code: API_ERROR_CODE.RATE_LIMITED, message: "Too many requests" })

beforeEach(() => {
  vi.clearAllMocks()
  session.getAuthToken.mockResolvedValue(undefined)
  session.getCartId.mockResolvedValue(undefined)
})

describe("addToCartAction", () => {
  const input = { variantId: "variant-18", quantity: 1, cakeWording: " Happy Birthday " }

  it("rejects invalid input without calling the API", async () => {
    const result = await addToCartAction({ variantId: "", quantity: 0 })

    expect(result.ok).toBe(false)
    expect(cartApi.createCart).not.toHaveBeenCalled()
    expect(cartApi.addCartLine).not.toHaveBeenCalled()
  })

  it("creates a cart for a first-time visitor and stores its id", async () => {
    session.getAuthToken.mockResolvedValue("token-1")
    cartApi.createCart.mockResolvedValue(apiCart)

    const result = await addToCartAction(input)

    expect(cartApi.createCart).toHaveBeenCalledWith(
      { variantId: "variant-18", quantity: 1, cakeWording: "Happy Birthday" },
      "token-1",
    )
    expect(session.setCartId).toHaveBeenCalledWith(apiCart.id)
    expect(nextCache.refresh).toHaveBeenCalled()
    expect(result).toMatchObject({ ok: true, data: { id: apiCart.id, totalQuantity: 1 } })
  })

  it("adds the line to the existing cart", async () => {
    session.getCartId.mockResolvedValue("cart-1?key=abc")
    cartApi.addCartLine.mockResolvedValue(apiCart)

    await addToCartAction(input)

    expect(cartApi.addCartLine).toHaveBeenCalledWith("cart-1?key=abc", {
      variantId: "variant-18",
      quantity: 1,
      cakeWording: "Happy Birthday",
    })
    expect(cartApi.createCart).not.toHaveBeenCalled()
  })

  it("starts a fresh cart when the stored cart is rejected", async () => {
    session.getCartId.mockResolvedValue("expired-cart")
    cartApi.addCartLine.mockRejectedValue(invalidInputError())
    cartApi.createCart.mockResolvedValue(apiCart)

    const result = await addToCartAction(input)

    expect(cartApi.createCart).toHaveBeenCalled()
    expect(session.setCartId).toHaveBeenCalledWith(apiCart.id)
    expect(result.ok).toBe(true)
  })

  it("does not create a new cart when the API is rate limited", async () => {
    session.getCartId.mockResolvedValue("cart-1")
    cartApi.addCartLine.mockRejectedValue(rateLimitError())

    const result = await addToCartAction(input)

    expect(cartApi.createCart).not.toHaveBeenCalled()
    expect(session.setCartId).not.toHaveBeenCalled()
    expect(result).toEqual({
      ok: false,
      error: "You're going a little fast. Please wait a moment and try again.",
      fieldErrors: undefined,
    })
  })
})

describe("updateCartLineAction", () => {
  it("fails when the visitor has no cart", async () => {
    const result = await updateCartLineAction({ lineId: "line-1", quantity: 2 })

    expect(result).toEqual({
      ok: false,
      error: "Your cart has expired. Please add the cake again.",
      fieldErrors: undefined,
    })
    expect(cartApi.updateCartLine).not.toHaveBeenCalled()
  })

  it("sends empty strings to clear removed messages", async () => {
    session.getCartId.mockResolvedValue("cart-1")
    cartApi.updateCartLine.mockResolvedValue(apiCart)

    const result = await updateCartLineAction({
      lineId: "line-1",
      quantity: 3,
      cakeWording: "Happy Birthday",
    })

    expect(cartApi.updateCartLine).toHaveBeenCalledWith({
      cartId: "cart-1",
      lineId: "line-1",
      quantity: 3,
      cakeWording: "Happy Birthday",
      greetingWording: "",
    })
    expect(nextCache.refresh).toHaveBeenCalled()
    expect(result.ok).toBe(true)
  })

  it("rejects a quantity outside the allowed range", async () => {
    session.getCartId.mockResolvedValue("cart-1")

    const result = await updateCartLineAction({ lineId: "line-1", quantity: 100 })

    expect(result.ok).toBe(false)
    expect(cartApi.updateCartLine).not.toHaveBeenCalled()
  })
})

describe("removeCartLineAction", () => {
  it("removes the line from the stored cart", async () => {
    session.getCartId.mockResolvedValue("cart-1")
    cartApi.removeCartLine.mockResolvedValue({ ...apiCart, lines: { nodes: [] } })

    const result = await removeCartLineAction({ lineId: "line-1" })

    expect(cartApi.removeCartLine).toHaveBeenCalledWith("cart-1", "line-1")
    expect(result).toMatchObject({ ok: true, data: { lines: [], totalQuantity: 0 } })
  })

  it("maps API failures to a friendly message", async () => {
    session.getCartId.mockResolvedValue("cart-1")
    cartApi.removeCartLine.mockRejectedValue(new Error("socket hang up"))

    const result = await removeCartLineAction({ lineId: "line-1" })

    expect(result).toEqual({
      ok: false,
      error: "Something went wrong. Please try again.",
      fieldErrors: undefined,
    })
    expect(nextCache.refresh).not.toHaveBeenCalled()
  })
})
