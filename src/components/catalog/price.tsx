import { formatPrice, formatPriceInThousands } from "@/lib/format"
import { cn } from "@/lib/utils"

type PriceProps = {
  amount: number
  currencyCode: string
  className?: string
}

/** Catalog price in thousands of rupiah, with the full amount for screen readers. */
export function Price({ amount, currencyCode, className }: PriceProps) {
  return (
    <p className={cn("font-display text-xl leading-6 text-brown", className)}>
      <span aria-hidden="true">{formatPriceInThousands(amount)}</span>
      <span className="sr-only">{formatPrice(amount, currencyCode)}</span>
    </p>
  )
}
