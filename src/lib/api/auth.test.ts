import { afterEach, describe, expect, it, vi } from "vitest"

const fetchMock = vi.fn()
vi.stubGlobal("fetch", fetchMock)

vi.stubEnv("API_BASE_URL", "https://api.test/api")

const { register } = await import("./auth")

afterEach(() => {
  fetchMock.mockReset()
})

describe("register", () => {
  it("sends camelCase name fields because the live API rejects snake_case", async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      status: 201,
      json: async () => ({
        success: true,
        data: { accessToken: "token", expiresAt: "2099-01-01T00:00:00Z" },
      }),
    })

    await register({
      email: "jane@example.com",
      password: "secret12",
      firstName: "Jane",
      lastName: "Doe",
    })

    expect(fetchMock).toHaveBeenCalledOnce()
    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit]
    expect(JSON.parse(String(init.body))).toEqual({
      email: "jane@example.com",
      password: "secret12",
      firstName: "Jane",
      lastName: "Doe",
    })
  })
})
