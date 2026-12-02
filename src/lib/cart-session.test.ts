import { beforeEach, describe, expect, it, vi } from "vitest"

const cartApi = vi.hoisted(() => ({ getCart: vi.fn() }))
const session = vi.hoisted(() => ({ getCartId: vi.fn() }))

vi.mock("@/lib/api/cart", () => cartApi)
vi.mock("@/lib/session", () => session)

const { getCurrentCart } = await import("./cart-session")
const { API_ERROR_CODE, ApiError } = await import("@/lib/api/errors")

beforeEach(() => {
  vi.clearAllMocks()
})

describe("getCurrentCart", () => {
  it("returns null without calling the API when there is no cart cookie", async () => {
    session.getCartId.mockResolvedValue(undefined)

    expect(await getCurrentCart()).toBeNull()
    expect(cartApi.getCart).not.toHaveBeenCalled()
  })

  it("maps the stored cart to the view model", async () => {
    session.getCartId.mockResolvedValue("cart-1")
    cartApi.getCart.mockResolvedValue({
      id: "cart-1",
      buyerIdentity: null,
      lines: { nodes: [] },
      cost: { subtotalAmount: { amount: "0.0", currencyCode: "IDR" } },
    })

    expect(await getCurrentCart()).toEqual({
      id: "cart-1",
      lines: [],
      totalQuantity: 0,
      subtotal: 0,
      currencyCode: "IDR",
    })
  })

  it("treats an unreadable cart as empty", async () => {
    session.getCartId.mockResolvedValue("expired-cart")
    cartApi.getCart.mockRejectedValue(
      new ApiError({ status: 400, code: API_ERROR_CODE.INVALID_INPUT, message: "Invalid cart" }),
    )

    expect(await getCurrentCart()).toBeNull()
  })
})
