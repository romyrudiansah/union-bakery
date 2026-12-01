"use server"

import { refresh } from "next/cache"

import {
  actionFailure,
  actionSuccess,
  toActionFailure,
  type ActionResult,
} from "@/lib/action-result"
import {
  addCartLine,
  createCart,
  removeCartLine,
  updateCartLine,
  type CartLineInput,
} from "@/lib/api/cart"
import { ApiError } from "@/lib/api/errors"
import type { Cart } from "@/lib/api/types"
import { toCartView, type CartView } from "@/lib/cart"
import { getAuthToken, getCartId, setCartId } from "@/lib/session"
import {
  addToCartSchema,
  removeCartLineSchema,
  updateCartLineSchema,
  type AddToCartInput,
  type UpdateCartLineInput,
} from "@/lib/validation"

const INVALID_INPUT_MESSAGE = "Please check the highlighted fields and try again."
const MISSING_CART_MESSAGE = "Your cart has expired. Please add the cake again."

async function addToExistingOrNewCart(input: CartLineInput): Promise<Cart> {
  const cartId = await getCartId()
  if (cartId) {
    try {
      return await addCartLine(cartId, input)
    } catch (error) {
      // An expired or foreign cart ID surfaces as invalid input; start a fresh cart instead.
      if (!(error instanceof ApiError) || error.isRateLimited || error.status >= 500) throw error
    }
  }
  return createCart(input, await getAuthToken())
}

export async function addToCartAction(input: AddToCartInput): Promise<ActionResult<CartView>> {
  const parsed = addToCartSchema.safeParse(input)
  if (!parsed.success) return actionFailure(INVALID_INPUT_MESSAGE)

  const { variantId, quantity, cakeWording, greetingCard } = parsed.data
  try {
    const cart = await addToExistingOrNewCart({
      variantId,
      quantity,
      cakeWording,
      greetingWording: greetingCard,
    })
    await setCartId(cart.id)
    refresh()
    return actionSuccess(toCartView(cart))
  } catch (error) {
    return toActionFailure(error)
  }
}

export async function updateCartLineAction(
  input: UpdateCartLineInput,
): Promise<ActionResult<CartView>> {
  const parsed = updateCartLineSchema.safeParse(input)
  if (!parsed.success) return actionFailure(INVALID_INPUT_MESSAGE)

  const cartId = await getCartId()
  if (!cartId) return actionFailure(MISSING_CART_MESSAGE)

  const { lineId, quantity, cakeWording, greetingCard } = parsed.data
  try {
    const cart = await updateCartLine({
      cartId,
      lineId,
      quantity,
      // Empty strings clear an attribute; `undefined` would leave the old value in place.
      cakeWording: cakeWording ?? "",
      greetingWording: greetingCard ?? "",
    })
    refresh()
    return actionSuccess(toCartView(cart))
  } catch (error) {
    return toActionFailure(error)
  }
}

export async function removeCartLineAction(input: {
  lineId: string
}): Promise<ActionResult<CartView>> {
  const parsed = removeCartLineSchema.safeParse(input)
  if (!parsed.success) return actionFailure(INVALID_INPUT_MESSAGE)

  const cartId = await getCartId()
  if (!cartId) return actionFailure(MISSING_CART_MESSAGE)

  try {
    const cart = await removeCartLine(cartId, parsed.data.lineId)
    refresh()
    return actionSuccess(toCartView(cart))
  } catch (error) {
    return toActionFailure(error)
  }
}
