"use client"

import { useRouter } from "next/navigation"
import { useCallback } from "react"
import { toast } from "sonner"

import type { AuthOutcome } from "@/actions/auth"
import { useCartDrawer } from "@/components/cart/cart-drawer-provider"

/** Navigates after login/registration and reports a resumed checkout. */
export function useAuthOutcome() {
  const router = useRouter()
  const { openCart } = useCartDrawer()

  return useCallback(
    (outcome: AuthOutcome, welcomeMessage: string) => {
      const { checkout } = outcome
      if (checkout.status === "completed") {
        toast.success("Thank you! Your order has been placed.", { description: checkout.message })
        router.replace("/")
        openCart({ name: "success", message: checkout.message })
        return
      }
      if (checkout.status === "failed") {
        toast.error(checkout.error)
        router.replace("/")
        openCart({ name: "delivery" })
        return
      }
      toast.success(welcomeMessage)
      router.replace("/account")
    },
    [router, openCart],
  )
}
