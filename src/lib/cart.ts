import type { Cart, CartLine } from "@/lib/api/types"
import type { ProductImage } from "@/lib/catalog"

export const CART_ATTRIBUTE = {
  cakeWording: "Cake Wording",
  greetingCard: "Greetings",
} as const

const DEFAULT_VARIANT_TITLE = "Default Title"
const NUMERIC_SIZE = /^\d+(\.\d+)?$/

export type CartLineView = {
  id: string
  variantId: string
  productTitle: string
  sizeLabel: string | null
  quantity: number
  unitPrice: number
  lineTotal: number
  currencyCode: string
  available: boolean
  image: ProductImage | null
  cakeWording: string | null
  greetingCard: string | null
}

export type CartView = {
  id: string
  lines: CartLineView[]
  totalQuantity: number
  subtotal: number
  currencyCode: string
}

function toNumber(value: string | number): number {
  const parsed = typeof value === "number" ? value : Number.parseFloat(value)
  return Number.isFinite(parsed) ? parsed : 0
}

function getAttribute(line: CartLine, key: string): string | null {
  const value = line.attributes.find((attribute) => attribute.key === key)?.value?.trim()
  return value ? value : null
}

function toSizeLabel(variantTitle: string): string | null {
  if (!variantTitle || variantTitle === DEFAULT_VARIANT_TITLE) return null
  return NUMERIC_SIZE.test(variantTitle) ? `${variantTitle} cm` : variantTitle
}

export function toCartLineView(line: CartLine): CartLineView {
  const unitPrice = toNumber(line.merchandise.price.amount)
  const image = line.merchandise.image
  return {
    id: line.id,
    variantId: line.merchandise.id,
    productTitle: line.merchandise.product.title,
    sizeLabel: toSizeLabel(line.merchandise.title),
    quantity: line.quantity,
    unitPrice,
    lineTotal: unitPrice * line.quantity,
    currencyCode: line.merchandise.price.currencyCode,
    available: line.merchandise.availableForSale,
    image: image?.url
      ? {
          url: image.url,
          width: image.width,
          height: image.height,
          alt: image.altText?.trim() || line.merchandise.product.title,
        }
      : null,
    cakeWording: getAttribute(line, CART_ATTRIBUTE.cakeWording),
    greetingCard: getAttribute(line, CART_ATTRIBUTE.greetingCard),
  }
}

/** Short line summary shown under the product title, e.g. "20 cm with cake wording". */
export function describeCartLine(
  line: Pick<CartLineView, "sizeLabel" | "cakeWording" | "greetingCard">,
): string {
  const extras = [
    line.cakeWording ? "cake wording" : null,
    line.greetingCard ? "greeting card" : null,
  ].filter(Boolean)
  const extrasLabel = extras.length > 0 ? `with ${extras.join(" & ")}` : ""
  const summary = [line.sizeLabel, extrasLabel].filter(Boolean).join(" ")
  return summary.charAt(0).toUpperCase() + summary.slice(1)
}

export function toCartView(cart: Cart): CartView {
  const lines = cart.lines.nodes.map(toCartLineView)
  return {
    id: cart.id,
    lines,
    totalQuantity: lines.reduce((total, line) => total + line.quantity, 0),
    subtotal: toNumber(cart.cost.subtotalAmount.amount),
    currencyCode: cart.cost.subtotalAmount.currencyCode,
  }
}
