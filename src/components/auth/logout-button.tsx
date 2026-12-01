"use client"

import { useRouter } from "next/navigation"
import { useTransition } from "react"
import { toast } from "sonner"

import { logoutAction } from "@/actions/auth"
import { Button } from "@/components/ui/button"

export function LogoutButton() {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  const handleLogout = () => {
    startTransition(async () => {
      const result = await logoutAction()
      if (!result.ok) {
        toast.error(result.error)
        return
      }
      toast.success("You have been logged out.")
      router.replace("/")
    })
  }

  return (
    <Button
      type="button"
      variant="outline"
      onClick={handleLogout}
      disabled={isPending}
      className="h-11 px-6 text-xs font-bold tracking-wide uppercase"
    >
      {isPending ? "Logging out…" : "Logout"}
    </Button>
  )
}
