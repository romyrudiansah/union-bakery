import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { apiFetch } from "./client"
import { API_ERROR_CODE, ApiError, NETWORK_ERROR_CODE } from "./errors"

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  })
}

describe("apiFetch", () => {
  const fetchMock = vi.fn<typeof fetch>()

  beforeEach(() => {
    vi.stubEnv("API_BASE_URL", "https://api.example.test/api/")
    vi.stubGlobal("fetch", fetchMock)
  })

  afterEach(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
    fetchMock.mockReset()
  })

  it("returns data from a success envelope", async () => {
    fetchMock.mockResolvedValue(jsonResponse({ success: true, data: [{ id: "1" }] }))

    await expect(apiFetch("/all-products")).resolves.toEqual([{ id: "1" }])
    expect(fetchMock).toHaveBeenCalledWith(
      "https://api.example.test/api/all-products",
      expect.objectContaining({ method: "GET" }),
    )
  })

  it("sends JSON body and raw authorization token", async () => {
    fetchMock.mockResolvedValue(jsonResponse({ success: true, data: { ok: true } }))

    await apiFetch("/checkout", { method: "POST", body: { cartId: "c1" }, token: "abc" })

    const [, init] = fetchMock.mock.calls[0]
    expect(init?.body).toBe(JSON.stringify({ cartId: "c1" }))
    expect(init?.headers).toMatchObject({
      Authorization: "abc",
      "Content-Type": "application/json",
    })
  })

  it("throws ApiError with field errors from an error envelope", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(
        {
          success: false,
          message: "Invalid Input!",
          code: 3,
          errors: [{ error: "email", message: "E-mail Required!" }],
        },
        400,
      ),
    )

    const error = await apiFetch("/register", { method: "POST", body: {} }).catch((e: unknown) => e)

    expect(error).toBeInstanceOf(ApiError)
    expect(error).toMatchObject({
      status: 400,
      code: API_ERROR_CODE.INVALID_INPUT,
      fieldErrors: { email: "E-mail Required!" },
    })
  })

  it("flags rate limiting", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse({ success: false, message: "Whoa, slow down!", code: 2 }, 429),
    )

    const error = (await apiFetch("/login").catch((e: unknown) => e)) as ApiError

    expect(error.isRateLimited).toBe(true)
  })

  it("maps non-JSON responses to an ApiError", async () => {
    fetchMock.mockResolvedValue(new Response("<html>Bad gateway</html>", { status: 502 }))

    await expect(apiFetch("/all-products")).rejects.toMatchObject({
      status: 502,
      code: API_ERROR_CODE.SERVER,
    })
  })

  it("maps network failures to a network ApiError", async () => {
    fetchMock.mockRejectedValue(new TypeError("fetch failed"))

    await expect(apiFetch("/all-products")).rejects.toMatchObject({
      status: 0,
      code: NETWORK_ERROR_CODE,
    })
  })

  it("fails fast when API_BASE_URL is missing", async () => {
    vi.stubEnv("API_BASE_URL", "")

    await expect(apiFetch("/all-products")).rejects.toThrow("API_BASE_URL is not configured")
    expect(fetchMock).not.toHaveBeenCalled()
  })
})
