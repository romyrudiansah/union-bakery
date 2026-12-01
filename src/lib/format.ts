const formatters = new Map<string, Intl.NumberFormat>()

function getFormatter(currencyCode: string): Intl.NumberFormat {
  let formatter = formatters.get(currencyCode)
  if (!formatter) {
    formatter = new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: currencyCode,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    })
    formatters.set(currencyCode, formatter)
  }
  return formatter
}

/** Formats API money values (`"850000.0"` or `850000`) as e.g. `Rp 850.000`. */
export function formatPrice(amount: string | number, currencyCode = "IDR"): string {
  const value = typeof amount === "number" ? amount : Number.parseFloat(amount)
  if (!Number.isFinite(value)) return ""
  return getFormatter(currencyCode)
    .format(value)
    .replace(/\u00a0/g, " ")
}
