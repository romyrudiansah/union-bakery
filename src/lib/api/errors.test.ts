import { describe, expect, it } from "vitest"

import { API_ERROR_CODE, ApiError, getErrorMessage, toFieldErrors } from "./errors"

describe("toFieldErrors", () => {
  it("keeps the first message per field and ignores errors without a field", () => {
    expect(
      toFieldErrors([
        { error: "email", message: "E-mail Required!" },
        { error: "email", message: "Second message" },
        { message: "GraphQL error message" },
      ]),
    ).toEqual({ email: "E-mail Required!" })
  })

  it("handles missing errors", () => {
    expect(toFieldErrors(undefined)).toEqual({})
    expect(toFieldErrors(null)).toEqual({})
  })
})

describe("getErrorMessage", () => {
  it("returns a friendly message for known API codes", () => {
    const error = new ApiError({
      status: 400,
      code: API_ERROR_CODE.INVALID_CREDENTIALS,
      message: "Invalid E-mail or Password",
    })

    expect(getErrorMessage(error)).toBe("Incorrect email or password.")
  })

  it("never leaks unknown error details", () => {
    expect(getErrorMessage(new Error("ECONNRESET at 10.0.0.1"))).toBe(
      "Something went wrong. Please try again.",
    )
  })
})
