"use server"

import { refresh } from "next/cache"

import {
  actionFailure,
  actionSuccess,
  toActionFailure,
  type ActionResult,
} from "@/lib/action-result"
import { login, register } from "@/lib/api/auth"
import { updateCartBuyerIdentity } from "@/lib/api/cart"
import type { AuthToken } from "@/lib/api/types"
import { completeCheckout, readPendingCheckout } from "@/lib/checkout"
import { clearAuthToken, clearPendingCheckout, getCartId, setAuthToken } from "@/lib/session"
import {
  loginSchema,
  registerSchema,
  type LoginFormValues,
  type RegisterFormValues,
} from "@/lib/validation"

/** Result of signing in: whether a checkout that was waiting for login has been completed. */
export type AuthOutcome = {
  checkout:
    | { status: "none" }
    | { status: "completed"; message: string }
    | { status: "failed"; error: string }
}

async function finishSignIn(token: AuthToken): Promise<AuthOutcome> {
  await setAuthToken(token.accessToken, token.expiresAt)

  const pending = await readPendingCheckout()
  if (!pending) {
    const cartId = await getCartId()
    // Best effort: link an anonymous cart to the customer; checkout re-links it anyway.
    if (cartId) await updateCartBuyerIdentity(cartId, token.accessToken).catch(() => undefined)
    return { checkout: { status: "none" } }
  }

  const result = await completeCheckout(token.accessToken, pending)
  if (!result.ok) return { checkout: { status: "failed", error: result.error } }
  if (result.data.status === "completed") {
    return { checkout: { status: "completed", message: result.data.message } }
  }
  return { checkout: { status: "failed", error: "Your session expired. Please log in again." } }
}

export async function loginAction(values: LoginFormValues): Promise<ActionResult<AuthOutcome>> {
  const parsed = loginSchema.safeParse(values)
  if (!parsed.success) return actionFailure("Please enter a valid email and password.")

  try {
    const token = await login(parsed.data)
    const outcome = await finishSignIn(token)
    refresh()
    return actionSuccess(outcome)
  } catch (error) {
    return toActionFailure(error)
  }
}

export async function registerAction(
  values: RegisterFormValues,
): Promise<ActionResult<AuthOutcome>> {
  const parsed = registerSchema.safeParse(values)
  if (!parsed.success) return actionFailure("Please check the highlighted fields and try again.")

  try {
    const token = await register(parsed.data)
    const outcome = await finishSignIn(token)
    refresh()
    return actionSuccess(outcome)
  } catch (error) {
    return toActionFailure(error)
  }
}

export async function logoutAction(): Promise<ActionResult> {
  await Promise.all([clearAuthToken(), clearPendingCheckout()])
  refresh()
  return actionSuccess(undefined)
}
