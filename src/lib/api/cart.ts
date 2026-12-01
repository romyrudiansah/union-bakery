import "server-only"

import { apiFetch } from "./client"
import type { Cart } from "./types"

export type CartLineInput = {
  variantId: string
  quantity: number
  cakeWording?: string
  greetingWording?: string
}

export type CartLineUpdateInput = {
  cartId: string
  lineId: string
  quantity?: number
  cakeWording?: string
  greetingWording?: string
}

export type CheckoutInput = {
  cartId: string
  phone: string
  deliveryDate: string
  deliveryTime: string
}

export function createCart(input: CartLineInput, token?: string): Promise<Cart> {
  return apiFetch<Cart>("/createCart", { method: "POST", body: input, token })
}

export function addCartLine(cartId: string, input: CartLineInput): Promise<Cart> {
  return apiFetch<Cart>("/cart-line-add", { method: "POST", body: { cartId, ...input } })
}

export async function getCart(cartId: string): Promise<Cart | null> {
  const data = await apiFetch<{ cart: Cart | null } | null>("/get-cart", {
    method: "POST",
    body: { cartId },
    retries: 2,
  })
  return data?.cart ?? null
}

export async function updateCartLine(input: CartLineUpdateInput): Promise<Cart> {
  const data = await apiFetch<{ cartLinesUpdate: { cart: Cart } }>("/update-cart-line", {
    method: "POST",
    body: input,
  })
  return data.cartLinesUpdate.cart
}

export function removeCartLine(cartId: string, lineId: string): Promise<Cart> {
  return apiFetch<Cart>("/remove-cart-item", {
    method: "POST",
    body: { cartId, lineIds: lineId },
  })
}

export function updateCartBuyerIdentity(cartId: string, token: string): Promise<Cart> {
  return apiFetch<Cart>("/update-cart-buyer-identity", {
    method: "POST",
    body: { cartId },
    token,
  })
}

export function checkout(input: CheckoutInput, token: string): Promise<{ message: string }> {
  return apiFetch<{ message: string }>("/checkout", { method: "POST", body: input, token })
}
