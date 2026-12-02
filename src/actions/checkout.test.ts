import { beforeEach, describe, expect, it, vi } from "vitest"

import { addDaysToIsoDate, getTodayIsoDate } from "@/lib/delivery"

const session = vi.hoisted(() => ({
  getAuthToken: vi.fn(),
  getCartId: vi.fn(),
  setPendingCheckout: vi.fn(),
}))
const checkoutService = vi.hoisted(() => ({ completeCheckout: vi.fn() }))

vi.mock("next/cache", () => ({ refresh: vi.fn() }))
vi.mock("next/server", () => ({ connection: vi.fn() }))
vi.mock("@/lib/session", () => session)
vi.mock("@/lib/checkout", () => ({
  ...checkoutService,
  EMPTY_CART_MESSAGE: "Your cart is empty.",
}))

const { checkoutAction } = await import("./checkout")

const delivery = {
  deliveryDate: addDaysToIsoDate(getTodayIsoDate(), 1),
  deliveryTime: "11AM - 2PM",
  phone: "0812 3456 7890",
}

describe("checkoutAction", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    session.getCartId.mockResolvedValue("cart-1")
  })

  it("rejects invalid delivery details", async () => {
    const result = await checkoutAction({ ...delivery, phone: "123" })
    expect(result.ok).toBe(false)
    expect(checkoutService.completeCheckout).not.toHaveBeenCalled()
  })

  it("fails when there is no cart", async () => {
    session.getCartId.mockResolvedValue(undefined)
    const result = await checkoutAction(delivery)
    expect(result).toEqual({ ok: false, error: "Your cart is empty.", fieldErrors: undefined })
  })

  it("stores the delivery details and asks guests to log in", async () => {
    session.getAuthToken.mockResolvedValue(undefined)

    const result = await checkoutAction(delivery)

    expect(result).toEqual({ ok: true, data: { status: "requires-auth" } })
    expect(session.setPendingCheckout).toHaveBeenCalledWith({
      ...delivery,
      phone: "081234567890",
    })
    expect(checkoutService.completeCheckout).not.toHaveBeenCalled()
  })

  it("completes checkout for signed-in customers", async () => {
    session.getAuthToken.mockResolvedValue("token-1")
    checkoutService.completeCheckout.mockResolvedValue({
      ok: true,
      data: { status: "completed", message: "Checkout has successfully!" },
    })

    const result = await checkoutAction(delivery)

    expect(checkoutService.completeCheckout).toHaveBeenCalledWith("token-1", {
      ...delivery,
      phone: "081234567890",
    })
    expect(result).toMatchObject({ ok: true, data: { status: "completed" } })
  })
})
