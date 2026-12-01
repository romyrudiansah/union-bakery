import { describe, expect, it } from "vitest"

import {
  addDaysToIsoDate,
  getTodayIsoDate,
  isDeliveryDateAllowed,
  isValidIsoDate,
} from "./delivery"

// 2026-12-01 20:00 UTC is already 2026-12-02 03:00 in Jakarta.
const now = new Date("2026-12-01T20:00:00Z")

describe("delivery dates", () => {
  it("uses the Jakarta calendar day", () => {
    expect(getTodayIsoDate(now)).toBe("2026-12-02")
  })

  it("adds days across month boundaries", () => {
    expect(addDaysToIsoDate("2026-12-31", 1)).toBe("2027-01-01")
  })

  it("rejects malformed and impossible dates", () => {
    expect(isValidIsoDate("2026-02-30")).toBe(false)
    expect(isValidIsoDate("02-12-2026")).toBe(false)
  })

  it("only allows today up to the booking window", () => {
    expect(isDeliveryDateAllowed("2026-12-01", now)).toBe(false)
    expect(isDeliveryDateAllowed("2026-12-02", now)).toBe(true)
    expect(isDeliveryDateAllowed("2027-01-31", now)).toBe(true)
    expect(isDeliveryDateAllowed("2027-02-01", now)).toBe(false)
  })
})
