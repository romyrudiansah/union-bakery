"use client"

import { ArrowLeftIcon } from "lucide-react"
import Link from "next/link"

import { useCartDrawer } from "@/components/cart/cart-drawer-provider"
import { CartLineEditor } from "@/components/cart/cart-line-editor"
import { CartLineItem } from "@/components/cart/cart-line-item"
import { DeliveryForm } from "@/components/cart/delivery-form"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet"
import type { CartView } from "@/lib/cart"
import { formatPrice } from "@/lib/format"

type CartDrawerProps = {
  cart: CartView | null
}

function BackButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-2 text-xs font-bold tracking-wide uppercase hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-army"
    >
      <ArrowLeftIcon className="size-4" aria-hidden="true" />
      Back
    </button>
  )
}

function EmptyCart({ onClose }: { onClose: () => void }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
      <p className="text-base font-semibold uppercase">Your cart is empty</p>
      <p className="text-sm text-muted-foreground">
        Browse our handcrafted signature cakes and add your favourite.
      </p>
      <Button asChild className="h-11 px-6 text-xs font-bold tracking-wide uppercase">
        <Link href="/shop" onClick={onClose}>
          Shop now
        </Link>
      </Button>
    </div>
  )
}

export function CartDrawer({ cart }: CartDrawerProps) {
  const { isOpen, view, closeCart, setView, openCart } = useCartDrawer()
  const lines = cart?.lines ?? []
  const editingLine = view.name === "edit" ? lines.find((line) => line.id === view.lineId) : null
  const activeView = view.name === "edit" && !editingLine ? "cart" : view.name
  const hasItems = lines.length > 0
  const showCart = () => setView({ name: "cart" })

  const titles = { cart: "Cart", edit: "Edit cart", delivery: "Delivery details" } as const

  return (
    <Sheet open={isOpen} onOpenChange={(open) => (open ? openCart(view) : closeCart())}>
      <SheetContent
        side="right"
        className="w-full gap-0 border-none bg-background p-0 sm:max-w-[382px]"
      >
        <div className="flex items-center gap-4 border-b border-raisin/10 px-6 py-5 pr-14">
          {activeView !== "cart" ? <BackButton onClick={showCart} /> : null}
          <SheetTitle className="text-base font-bold uppercase">{titles[activeView]}</SheetTitle>
        </div>
        <SheetDescription className="sr-only">
          Review your cart, choose a delivery date and check out.
        </SheetDescription>

        {activeView === "edit" && editingLine ? (
          <CartLineEditor key={editingLine.id} line={editingLine} onDone={showCart} />
        ) : null}

        {activeView === "delivery" && cart && hasItems ? (
          <DeliveryForm
            subtotal={cart.subtotal}
            currencyCode={cart.currencyCode}
            onCompleted={closeCart}
          />
        ) : null}

        {activeView === "cart" || (activeView === "delivery" && !hasItems) ? (
          hasItems && cart ? (
            <>
              <ul className="flex-1 overflow-y-auto px-6" aria-label="Cart items">
                {lines.map((line) => (
                  <CartLineItem
                    key={`${line.id}:${line.quantity}`}
                    line={line}
                    onEdit={(lineId) => setView({ name: "edit", lineId })}
                  />
                ))}
              </ul>
              <div className="flex flex-col gap-3 border-t border-raisin/10 px-6 py-4">
                <div className="flex items-center justify-between text-sm font-semibold uppercase">
                  <span>Subtotal</span>
                  <span aria-live="polite">{formatPrice(cart.subtotal, cart.currencyCode)}</span>
                </div>
                <Button
                  type="button"
                  onClick={() => setView({ name: "delivery" })}
                  className="h-11 w-full text-xs font-bold tracking-wide uppercase"
                >
                  Choose delivery date
                </Button>
              </div>
            </>
          ) : (
            <EmptyCart onClose={closeCart} />
          )
        ) : null}
      </SheetContent>
    </Sheet>
  )
}
