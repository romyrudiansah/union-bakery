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

const thousandsFormatter = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 })

function toAmount(amount: string | number): number {
  return typeof amount === "number" ? amount : Number.parseFloat(amount)
}

/**
 * Formats a price in thousands of rupiah, as shown in the catalog design
 * (`"850000.0"` → `850`, `1250000` → `1.250`).
 */
export function formatPriceInThousands(amount: string | number): string {
  const value = toAmount(amount)
  if (!Number.isFinite(value)) return ""
  return thousandsFormatter.format(Math.round(value / 1000))
}

/** Formats API money values (`"850000.0"` or `850000`) as e.g. `Rp 850.000`. */
export function formatPrice(amount: string | number, currencyCode = "IDR"): string {
  const value = toAmount(amount)
  if (!Number.isFinite(value)) return ""
  return getFormatter(currencyCode)
    .format(value)
    .replace(/\u00a0/g, " ")
}
