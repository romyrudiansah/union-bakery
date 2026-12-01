import "server-only"

import { cookies } from "next/headers"

const COOKIE = {
  token: "ub_token",
  cartId: "ub_cart",
  pendingCheckout: "ub_pending_checkout",
} as const

const THIRTY_DAYS_SECONDS = 60 * 60 * 24 * 30
const PENDING_CHECKOUT_SECONDS = 60 * 30

const baseCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
} as const

export async function getAuthToken(): Promise<string | undefined> {
  return (await cookies()).get(COOKIE.token)?.value
}

export async function setAuthToken(accessToken: string, expiresAt: string): Promise<void> {
  const expires = new Date(expiresAt)
  const hasUsableExpiry = !Number.isNaN(expires.getTime()) && expires.getTime() > Date.now()
  const store = await cookies()
  store.set(COOKIE.token, accessToken, {
    ...baseCookieOptions,
    ...(hasUsableExpiry ? { expires } : { maxAge: THIRTY_DAYS_SECONDS }),
  })
}

export async function clearAuthToken(): Promise<void> {
  ;(await cookies()).delete(COOKIE.token)
}

export async function getCartId(): Promise<string | undefined> {
  return (await cookies()).get(COOKIE.cartId)?.value
}

export async function setCartId(cartId: string): Promise<void> {
  ;(await cookies()).set(COOKIE.cartId, cartId, {
    ...baseCookieOptions,
    maxAge: THIRTY_DAYS_SECONDS,
  })
}

export async function clearCartId(): Promise<void> {
  ;(await cookies()).delete(COOKIE.cartId)
}

export async function getPendingCheckout<T>(
  parse: (value: unknown) => T | null,
): Promise<T | null> {
  const raw = (await cookies()).get(COOKIE.pendingCheckout)?.value
  if (!raw) return null
  try {
    return parse(JSON.parse(raw))
  } catch {
    return null
  }
}

export async function setPendingCheckout(value: unknown): Promise<void> {
  ;(await cookies()).set(COOKIE.pendingCheckout, JSON.stringify(value), {
    ...baseCookieOptions,
    maxAge: PENDING_CHECKOUT_SECONDS,
  })
}

export async function clearPendingCheckout(): Promise<void> {
  ;(await cookies()).delete(COOKIE.pendingCheckout)
}
