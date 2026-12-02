export const DELIVERY_TIME_ZONE = "Asia/Jakarta"
export const DELIVERY_WINDOW_DAYS = 60

export const DELIVERY_TIME_SLOTS = ["11AM - 2PM", "3PM - 5PM", "6PM - 8PM"] as const

export type DeliveryTimeSlot = (typeof DELIVERY_TIME_SLOTS)[number]

const isoDateFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: DELIVERY_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
})

const displayDateFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: "UTC",
  weekday: "short",
  day: "numeric",
  month: "long",
  year: "numeric",
})

/** Today's date (`YYYY-MM-DD`) in the bakery's time zone. */
export function getTodayIsoDate(now: Date = new Date()): string {
  return isoDateFormatter.format(now)
}

export function addDaysToIsoDate(isoDate: string, days: number): string {
  const date = new Date(`${isoDate}T00:00:00Z`)
  date.setUTCDate(date.getUTCDate() + days)
  return date.toISOString().slice(0, 10)
}

export function isValidIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
}

/** Whether a `YYYY-MM-DD` date falls inside the bookable delivery window. */
export function isDeliveryDateAllowed(value: string, now: Date = new Date()): boolean {
  if (!isValidIsoDate(value)) return false
  const today = getTodayIsoDate(now)
  return value >= today && value <= addDaysToIsoDate(today, DELIVERY_WINDOW_DAYS)
}

export function formatDeliveryDate(isoDate: string): string {
  if (!isValidIsoDate(isoDate)) return isoDate
  return displayDateFormatter.format(new Date(`${isoDate}T00:00:00Z`))
}
