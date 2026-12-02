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

const { loginAction, logoutAction, registerAction } = await import("./auth")
const { ApiError } = await import("@/lib/api/errors")

const credentials = { email: "Jane@Example.com", password: "secret" }
const pendingDelivery = {
  deliveryDate: "2026-12-10",
  deliveryTime: "11AM - 2PM",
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

  it("links an anonymous cart without failing the login when linking fails", async () => {
    checkoutService.readPendingCheckout.mockResolvedValue(null)
    session.getCartId.mockResolvedValue("cart-1")
    cartApi.updateCartBuyerIdentity.mockRejectedValue(new Error("network"))

    const result = await loginAction(credentials)

    expect(cartApi.updateCartBuyerIdentity).toHaveBeenCalledWith("cart-1", "token-1")
    expect(result).toEqual({ ok: true, data: { checkout: { status: "none" } } })
  })

  it("asks to log in again when the resumed checkout reports an expired session", async () => {
    checkoutService.readPendingCheckout.mockResolvedValue(pendingDelivery)
    checkoutService.completeCheckout.mockResolvedValue({
      ok: true,
      data: { status: "requires-auth" },
    })

    const result = await loginAction(credentials)

    expect(result).toEqual({
      ok: true,
      data: {
        checkout: { status: "failed", error: "Your session expired. Please log in again." },
      },
    })
  })

  it("rejects malformed credentials before calling the API", async () => {
    const result = await loginAction({ email: "not-an-email", password: "" })

    expect(result.ok).toBe(false)
    expect(authApi.login).not.toHaveBeenCalled()
  })
})

describe("registerAction", () => {
  const values = {
    firstName: " Jane ",
    lastName: "Doe",
    email: "jane@example.com",
    password: "secret1",
  }

  beforeEach(() => {
    vi.clearAllMocks()
    authApi.register.mockResolvedValue({
      accessToken: "token-2",
      expiresAt: "2099-01-01T00:00:00Z",
    })
  })

  it("signs the new customer in and resumes a pending checkout", async () => {
    checkoutService.readPendingCheckout.mockResolvedValue(pendingDelivery)
    checkoutService.completeCheckout.mockResolvedValue({
      ok: true,
      data: { status: "completed", message: "Checkout has successfully!" },
    })

    const result = await registerAction(values)

    expect(authApi.register).toHaveBeenCalledWith({ ...values, firstName: "Jane" })
    expect(session.setAuthToken).toHaveBeenCalledWith("token-2", "2099-01-01T00:00:00Z")
    expect(checkoutService.completeCheckout).toHaveBeenCalledWith("token-2", pendingDelivery)
    expect(result).toMatchObject({ ok: true, data: { checkout: { status: "completed" } } })
  })

  it("surfaces field errors when the email is already registered", async () => {
    authApi.register.mockRejectedValue(
      new ApiError({
        status: 400,
        code: 4,
        message: "Email has already been taken",
        fieldErrors: { email: "Email has already been taken" },
      }),
    )

    const result = await registerAction(values)

    expect(result).toEqual({
      ok: false,
      error: "This email is already registered. Try logging in instead.",
      fieldErrors: { email: "Email has already been taken" },
    })
  })

  it("rejects a short password before calling the API", async () => {
    const result = await registerAction({ ...values, password: "123" })

    expect(result.ok).toBe(false)
    expect(authApi.register).not.toHaveBeenCalled()
  })
})

describe("logoutAction", () => {
  it("clears the token and any pending checkout", async () => {
    vi.clearAllMocks()

    const result = await logoutAction()

    expect(session.clearAuthToken).toHaveBeenCalled()
    expect(session.clearPendingCheckout).toHaveBeenCalled()
    expect(result).toEqual({ ok: true, data: undefined })
  })
})
