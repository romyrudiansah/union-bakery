import "server-only"

import { cache } from "react"

import { getCart } from "@/lib/api/cart"
import { ApiError } from "@/lib/api/errors"
import { toCartView, type CartView } from "@/lib/cart"
import { getCartId } from "@/lib/session"

/**
 * The visitor's cart for the current request (deduplicated across the header badge and drawer).
 * Returns `null` when there is no cart or the stored cart can no longer be read.
 */
export const getCurrentCart = cache(async (): Promise<CartView | null> => {
  const cartId = await getCartId()
  if (!cartId) return null

  try {
    const cart = await getCart(cartId)
    return cart ? toCartView(cart) : null
  } catch (error) {
    if (!(error instanceof ApiError)) console.error("Failed to load cart", error)
    return null
  }
})
