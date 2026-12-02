import { beforeEach, describe, expect, it, vi } from "vitest"

const cookieStore = vi.hoisted(() => ({ get: vi.fn(), set: vi.fn(), delete: vi.fn() }))

vi.mock("next/headers", () => ({ cookies: async () => cookieStore }))

const { getPendingCheckout, setAuthToken, setCartId, setPendingCheckout } =
  await import("./session")

const parseObject = (value: unknown) => (typeof value === "object" ? value : null)

beforeEach(() => {
  vi.clearAllMocks()
})

describe("setAuthToken", () => {
  it("stores the token in an httpOnly cookie that expires with the token", async () => {
    await setAuthToken("token-1", "2099-01-01T00:00:00Z")

    expect(cookieStore.set).toHaveBeenCalledWith(
      "ub_token",
      "token-1",
      expect.objectContaining({
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        expires: new Date("2099-01-01T00:00:00Z"),
      }),
    )
  })

  it("falls back to a max age when the expiry is missing or already past", async () => {
    await setAuthToken("token-1", "not-a-date")
    await setAuthToken("token-1", "2000-01-01T00:00:00Z")

    for (const [, , options] of cookieStore.set.mock.calls) {
      expect(options).not.toHaveProperty("expires")
      expect(options).toHaveProperty("maxAge", 60 * 60 * 24 * 30)
    }
  })
})

describe("setCartId", () => {
  it("stores the cart id unmodified, including its key", async () => {
    await setCartId("gid://shopify/Cart/abc?key=123")

    expect(cookieStore.set).toHaveBeenCalledWith(
      "ub_cart",
      "gid://shopify/Cart/abc?key=123",
      expect.objectContaining({ httpOnly: true }),
    )
  })
})

describe("pending checkout cookie", () => {
  it("serialises the delivery details with a short lifetime", async () => {
    await setPendingCheckout({ phone: "081234567890" })

    expect(cookieStore.set).toHaveBeenCalledWith(
      "ub_pending_checkout",
      JSON.stringify({ phone: "081234567890" }),
      expect.objectContaining({ httpOnly: true, maxAge: 60 * 30 }),
    )
  })

  it("parses the stored value and ignores missing or corrupt cookies", async () => {
    cookieStore.get.mockReturnValueOnce({ value: '{"phone":"081234567890"}' })
    expect(await getPendingCheckout(parseObject)).toEqual({ phone: "081234567890" })

    cookieStore.get.mockReturnValueOnce(undefined)
    expect(await getPendingCheckout(parseObject)).toBeNull()

    cookieStore.get.mockReturnValueOnce({ value: "{not json" })
    expect(await getPendingCheckout(parseObject)).toBeNull()
  })
})
