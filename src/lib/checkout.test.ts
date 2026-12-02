import { beforeEach, describe, expect, it, vi } from "vitest"

import { addDaysToIsoDate, getTodayIsoDate } from "@/lib/delivery"

const cartApi = vi.hoisted(() => ({ checkout: vi.fn(), updateCartBuyerIdentity: vi.fn() }))
const session = vi.hoisted(() => ({
  clearAuthToken: vi.fn(),
  clearCartId: vi.fn(),
  clearPendingCheckout: vi.fn(),
  getCartId: vi.fn(),
  getPendingCheckout: vi.fn(),
  setPendingCheckout: vi.fn(),
}))

vi.mock("next/server", () => ({ connection: vi.fn() }))
vi.mock("@/lib/api/cart", () => cartApi)
vi.mock("@/lib/session", () => session)

const { completeCheckout, EMPTY_CART_MESSAGE, readPendingCheckout } = await import("./checkout")
const { API_ERROR_CODE, ApiError } = await import("@/lib/api/errors")

const delivery = {
  deliveryDate: addDaysToIsoDate(getTodayIsoDate(), 1),
  deliveryTime: "11AM - 2PM",
  phone: "081234567890",
} as const

beforeEach(() => {
  vi.clearAllMocks()
  session.getCartId.mockResolvedValue("cart-1")
  cartApi.updateCartBuyerIdentity.mockResolvedValue({})
})

describe("completeCheckout", () => {
  it("links the cart to the customer, checks out and clears the session cart", async () => {
    cartApi.checkout.mockResolvedValue({ message: "Checkout has successfully!" })

    const result = await completeCheckout("token-1", delivery)

    expect(cartApi.updateCartBuyerIdentity).toHaveBeenCalledWith("cart-1", "token-1")
    expect(cartApi.checkout).toHaveBeenCalledWith({ cartId: "cart-1", ...delivery }, "token-1")
    expect(session.clearCartId).toHaveBeenCalled()
    expect(session.clearPendingCheckout).toHaveBeenCalled()
    expect(result).toEqual({
      ok: true,
      data: { status: "completed", message: "Checkout has successfully!" },
    })
  })

  it("drops the pending checkout when there is no cart", async () => {
    session.getCartId.mockResolvedValue(undefined)

    const result = await completeCheckout("token-1", delivery)

    expect(session.clearPendingCheckout).toHaveBeenCalled()
    expect(cartApi.checkout).not.toHaveBeenCalled()
    expect(result).toEqual({ ok: false, error: EMPTY_CART_MESSAGE, fieldErrors: undefined })
  })

  it("keeps the delivery details and asks for login again when the token expired", async () => {
    cartApi.checkout.mockRejectedValue(
      new ApiError({ status: 401, code: API_ERROR_CODE.NOT_AUTHENTICATED, message: "Expired" }),
    )

    const result = await completeCheckout("token-1", delivery)

    expect(session.clearAuthToken).toHaveBeenCalled()
    expect(session.setPendingCheckout).toHaveBeenCalledWith(delivery)
    expect(session.clearCartId).not.toHaveBeenCalled()
    expect(result).toEqual({ ok: true, data: { status: "requires-auth" } })
  })

  it("keeps the cart and reports other failures", async () => {
    cartApi.checkout.mockRejectedValue(
      new ApiError({
        status: 400,
        code: API_ERROR_CODE.INVALID_INPUT,
        message: "Invalid phone",
        fieldErrors: { phone: "Invalid phone" },
      }),
    )

    const result = await completeCheckout("token-1", delivery)

    expect(session.clearCartId).not.toHaveBeenCalled()
    expect(result).toEqual({
      ok: false,
      error: "Some of the information looks invalid. Please check and try again.",
      fieldErrors: { phone: "Invalid phone" },
    })
  })
})

describe("readPendingCheckout", () => {
  it("ignores stored values that are no longer valid", async () => {
    session.getPendingCheckout.mockImplementation(async (parse: (value: unknown) => unknown) =>
      parse({ deliveryDate: "", deliveryTime: "midnight", phone: "1" }),
    )

    expect(await readPendingCheckout()).toBeNull()
  })

  it("returns valid stored delivery details", async () => {
    session.getPendingCheckout.mockImplementation(async (parse: (value: unknown) => unknown) =>
      parse(delivery),
    )

    expect(await readPendingCheckout()).toEqual(delivery)
  })
})
