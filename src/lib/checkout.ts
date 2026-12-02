import "server-only"

import { connection } from "next/server"

import {
  actionFailure,
  actionSuccess,
  toActionFailure,
  type ActionResult,
} from "@/lib/action-result"
import { checkout, updateCartBuyerIdentity } from "@/lib/api/cart"
import { ApiError } from "@/lib/api/errors"
import {
  clearAuthToken,
  clearCartId,
  clearPendingCheckout,
  getCartId,
  getPendingCheckout,
  setPendingCheckout,
} from "@/lib/session"
import { deliverySchema, type DeliveryData } from "@/lib/validation"

export type CheckoutOutcome = { status: "completed"; message: string } | { status: "requires-auth" }

export const EMPTY_CART_MESSAGE = "Your cart is empty. Add a cake before checking out."

function parsePendingCheckout(value: unknown): DeliveryData | null {
  const parsed = deliverySchema.safeParse(value)
  return parsed.success ? parsed.data : null
}

export async function readPendingCheckout(): Promise<DeliveryData | null> {
  // Delivery-date validation reads the current time, which Cache Components only allows at request time.
  await connection()
  return getPendingCheckout(parsePendingCheckout)
}

/**
 * Attaches the cart to the customer and submits the delivery details.
 * An expired token stores the delivery details again so checkout can resume after logging in.
 */
export async function completeCheckout(
  token: string,
  delivery: DeliveryData,
): Promise<ActionResult<CheckoutOutcome>> {
  const cartId = await getCartId()
  if (!cartId) {
    await clearPendingCheckout()
    return actionFailure(EMPTY_CART_MESSAGE)
  }

  try {
    await updateCartBuyerIdentity(cartId, token)
    const result = await checkout({ cartId, ...delivery }, token)
    await Promise.all([clearCartId(), clearPendingCheckout()])
    return actionSuccess({ status: "completed", message: result.message })
  } catch (error) {
    if (error instanceof ApiError && error.isUnauthenticated) {
      await Promise.all([clearAuthToken(), setPendingCheckout(delivery)])
      return actionSuccess({ status: "requires-auth" })
    }
    return toActionFailure(error)
  }
}
