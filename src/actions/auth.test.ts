import { beforeEach, describe, expect, it, vi } from "vitest"

const authApi = vi.hoisted(() => ({ login: vi.fn(), register: vi.fn() }))
const cartApi = vi.hoisted(() => ({ updateCartBuyerIdentity: vi.fn() }))
const checkoutService = vi.hoisted(() => ({
  completeCheckout: vi.fn(),
  readPendingCheckout: vi.fn(),
}))
const session = vi.hoisted(() => ({
  setAuthToken: vi.fn(),
  clearAuthToken: vi.fn(),
  clearPendingCheckout: vi.fn(),
  getCartId: vi.fn(),
}))

vi.mock("next/cache", () => ({ refresh: vi.fn() }))
vi.mock("@/lib/api/auth", () => authApi)
vi.mock("@/lib/api/cart", () => cartApi)
vi.mock("@/lib/checkout", () => checkoutService)
vi.mock("@/lib/session", () => session)

const { loginAction } = await import("./auth")
const { ApiError } = await import("@/lib/api/errors")

const credentials = { email: "Jane@Example.com", password: "secret" }
const pendingDelivery = {
  deliveryDate: "2026-12-10",
  deliveryTime: "09.00 - 12.00",
  phone: "081234567890",
}

describe("loginAction", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    authApi.login.mockResolvedValue({ accessToken: "token-1", expiresAt: "2099-01-01T00:00:00Z" })
    cartApi.updateCartBuyerIdentity.mockResolvedValue({})
  })

  it("stores the token and reports no pending checkout", async () => {
    checkoutService.readPendingCheckout.mockResolvedValue(null)

    const result = await loginAction(credentials)

    expect(authApi.login).toHaveBeenCalledWith({ email: "jane@example.com", password: "secret" })
    expect(session.setAuthToken).toHaveBeenCalledWith("token-1", "2099-01-01T00:00:00Z")
    expect(result).toEqual({ ok: true, data: { checkout: { status: "none" } } })
  })

  it("resumes a pending checkout right after login", async () => {
    checkoutService.readPendingCheckout.mockResolvedValue(pendingDelivery)
    checkoutService.completeCheckout.mockResolvedValue({
      ok: true,
      data: { status: "completed", message: "Checkout has successfully!" },
    })

    const result = await loginAction(credentials)

    expect(checkoutService.completeCheckout).toHaveBeenCalledWith("token-1", pendingDelivery)
    expect(result).toEqual({
      ok: true,
      data: { checkout: { status: "completed", message: "Checkout has successfully!" } },
    })
  })

  it("reports a failed resumed checkout without failing the login", async () => {
    checkoutService.readPendingCheckout.mockResolvedValue(pendingDelivery)
    checkoutService.completeCheckout.mockResolvedValue({ ok: false, error: "Out of stock" })

    const result = await loginAction(credentials)

    expect(result).toEqual({
      ok: true,
      data: { checkout: { status: "failed", error: "Out of stock" } },
    })
  })

  it("returns a friendly error for invalid credentials", async () => {
    authApi.login.mockRejectedValue(
      new ApiError({ status: 400, code: 5, message: "Invalid E-mail or Password" }),
    )

    const result = await loginAction(credentials)

    expect(result.ok).toBe(false)
    expect(session.setAuthToken).not.toHaveBeenCalled()
  })
})
