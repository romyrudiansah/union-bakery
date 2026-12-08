import Link from "next/link"

import { DrawerFooter, drawerActionClassName } from "@/components/cart/drawer-footer"
import { Button } from "@/components/ui/button"

type CheckoutSuccessProps = {
  message?: string
  onClose: () => void
}

export function CheckoutSuccess({ message, onClose }: CheckoutSuccessProps) {
  return (
    <div className="flex flex-1 flex-col">
      <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
        <p className="font-display text-3xl leading-9 text-brown">Thank you</p>
        <p className="text-base leading-6 font-semibold text-raisin uppercase">
          Your order has been placed
        </p>
        <p className="max-w-64 text-sm leading-5 text-muted-foreground">
          {message?.trim() || "We'll start preparing your cake and confirm delivery shortly."}
        </p>
      </div>
      <DrawerFooter className="border-t border-raisin bg-white">
        <Button asChild className={drawerActionClassName}>
          <Link href="/shop" onClick={onClose}>
            Continue shopping
          </Link>
        </Button>
      </DrawerFooter>
    </div>
  )
}
