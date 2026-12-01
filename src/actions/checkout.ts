"use server"

import { refresh } from "next/cache"

import { actionFailure, actionSuccess, type ActionResult } from "@/lib/action-result"
import { completeCheckout, EMPTY_CART_MESSAGE, type CheckoutOutcome } from "@/lib/checkout"
import { getAuthToken, getCartId, setPendingCheckout } from "@/lib/session"
import { deliverySchema, type DeliveryInput } from "@/lib/validation"

/**
 * Submits the order. Guests are asked to log in; their delivery details are kept in an
 * httpOnly cookie so the checkout completes automatically right after login or registration.
 */
export async function checkoutAction(input: DeliveryInput): Promise<ActionResult<CheckoutOutcome>> {
  const parsed = deliverySchema.safeParse(input)
  if (!parsed.success) {
    return actionFailure("Please complete the delivery details.")
  }

  if (!(await getCartId())) return actionFailure(EMPTY_CART_MESSAGE)

  const token = await getAuthToken()
  if (!token) {
    await setPendingCheckout(parsed.data)
    return actionSuccess({ status: "requires-auth" })
  }

  const result = await completeCheckout(token, parsed.data)
  if (result.ok) refresh()
  return result
}
