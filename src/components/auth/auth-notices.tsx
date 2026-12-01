import { redirect } from "next/navigation"

import { readPendingCheckout } from "@/lib/checkout"
import { getAuthToken } from "@/lib/session"

/** Sends signed-in customers away from the login/register pages. */
export async function RedirectIfAuthenticated() {
  if (await getAuthToken()) redirect("/account")
  return null
}

export async function PendingCheckoutNotice() {
  const pending = await readPendingCheckout()
  if (!pending) return null

  return (
    <p role="status" className="mb-8 border border-army/30 bg-army/5 p-4 text-sm leading-5">
      Log in or create an account to complete your order. Your delivery details are saved and
      checkout will finish automatically.
    </p>
  )
}
