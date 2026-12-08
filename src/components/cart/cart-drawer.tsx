"use client"

import { XIcon } from "lucide-react"
import dynamic from "next/dynamic"
import Link from "next/link"
import { useRef, type ReactNode } from "react"

import { useCartDrawer } from "@/components/cart/cart-drawer-provider"
import { CartLineEditor } from "@/components/cart/cart-line-editor"
import { CartLineItem } from "@/components/cart/cart-line-item"
import { CheckoutSuccess } from "@/components/cart/checkout-success"
import { DrawerFooter, drawerActionClassName } from "@/components/cart/drawer-footer"
import { PriceNote } from "@/components/catalog/page-heading"
import { Price } from "@/components/catalog/price"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet"
import type { CartView } from "@/lib/cart"

type CartDrawerProps = {
  cart: CartView | null
}

// The calendar and select widgets are only needed once a visitor reaches the delivery step.
const DeliveryForm = dynamic(
  async () => (await import("@/components/cart/delivery-form")).DeliveryForm,
  {
    loading: () => (
      <p role="status" className="px-4 py-6 text-sm text-muted-foreground lg:px-5">
        Loading delivery options…
      </p>
    ),
  },
)

const textButtonClassName =
  "inline-flex min-h-6 items-center text-sm leading-5 font-medium text-army uppercase underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-army"

function BackButton({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className={textButtonClassName}>
      Back
    </button>
  )
}

function CloseButton() {
  return (
    <SheetClose asChild>
      <button
        type="button"
        aria-label="Close cart"
        className="-m-2 inline-flex size-10 shrink-0 items-center justify-center text-raisin transition-colors hover:text-army focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-army"
      >
        <XIcon className="size-6" strokeWidth={1.5} aria-hidden="true" />
      </button>
    </SheetClose>
  )
}

function EmptyCart({ onClose }: { onClose: () => void }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center motion-safe:animate-rise">
      <p className="text-base leading-6 font-semibold text-raisin uppercase">Your cart is empty</p>
      <p className="max-w-64 text-sm leading-5 text-muted-foreground">
        Browse our handcrafted signature cakes and add your favourite.
      </p>
      <Button asChild className="mt-3 h-12 px-8 text-sm font-bold uppercase">
        <Link href="/shop" onClick={onClose}>
          Shop now
        </Link>
      </Button>
    </div>
  )
}

function DrawerPanel({ viewKey, children }: { viewKey: string; children: ReactNode }) {
  return (
    <div
      key={viewKey}
      className="flex min-h-0 flex-1 flex-col overflow-hidden motion-safe:animate-drawer-enter"
    >
      {children}
    </div>
  )
}

export function CartDrawer({ cart }: CartDrawerProps) {
  const { isOpen, view, closeCart, setView, openCart } = useCartDrawer()
  const lines = cart?.lines ?? []
  const editingLine = view.name === "edit" ? lines.find((line) => line.id === view.lineId) : null
  const hasItems = lines.length > 0
  const activeView =
    view.name === "success"
      ? "success"
      : (view.name === "edit" && !editingLine) || (view.name === "delivery" && !hasItems)
        ? "cart"
        : view.name
  const showCart = () => setView({ name: "cart" })
  const returnFocusRef = useRef<HTMLElement | null>(null)
  const successMessage = view.name === "success" ? view.message : undefined

  return (
    <Sheet open={isOpen} onOpenChange={(open) => (open ? openCart(view) : closeCart())}>
      <SheetContent
        side="right"
        showCloseButton={false}
        // The drawer has no Radix trigger (it opens from the header, PDP and auth flows),
        // so focus is returned manually to whichever control opened it.
        onOpenAutoFocus={() => {
          returnFocusRef.current =
            document.activeElement instanceof HTMLElement ? document.activeElement : null
        }}
        onCloseAutoFocus={(event) => {
          const target = returnFocusRef.current
          if (!target?.isConnected) return
          event.preventDefault()
          target.focus()
        }}
        className="gap-0 border-none bg-background paper-texture p-0 data-[side=right]:w-full data-[side=right]:sm:max-w-[382px]"
      >
        <SheetDescription className="sr-only">
          Review your cart, choose a delivery date and check out.
        </SheetDescription>

        {activeView === "success" ? (
          <DrawerPanel viewKey="success">
            <div className="flex items-start justify-between gap-4 px-4 pt-6 pb-2 lg:px-5">
              <SheetTitle className="text-2xl leading-8 font-bold text-raisin uppercase">
                Order confirmed
              </SheetTitle>
              <CloseButton />
            </div>
            <CheckoutSuccess message={successMessage} onClose={closeCart} />
          </DrawerPanel>
        ) : null}

        {activeView === "cart" ? (
          <DrawerPanel viewKey="cart">
            <div className="flex items-start justify-between gap-4 px-4 pt-6 pb-2 lg:px-5">
              <div className="flex flex-col gap-1">
                <SheetTitle className="text-2xl leading-8 font-bold text-raisin uppercase">
                  Cart
                </SheetTitle>
                <PriceNote className="text-sm leading-5 lg:text-sm" />
              </div>
              <CloseButton />
            </div>

            {cart && hasItems ? (
              <>
                <ul className="flex-1 overflow-y-auto px-4 lg:px-5" aria-label="Cart items">
                  {lines.map((line, index) => (
                    <CartLineItem
                      key={line.id}
                      line={line}
                      enterIndex={index}
                      onEdit={(lineId) => setView({ name: "edit", lineId })}
                    />
                  ))}
                </ul>
                <DrawerFooter className="border-t border-raisin bg-white">
                  <div
                    aria-live="polite"
                    className="flex items-center justify-between gap-4 text-xs leading-4 font-medium text-raisin uppercase"
                  >
                    <span>Subtotal</span>
                    <Price
                      amount={cart.subtotal}
                      currencyCode={cart.currencyCode}
                      className="text-xl leading-6"
                    />
                  </div>
                  <Button
                    type="button"
                    onClick={() => setView({ name: "delivery" })}
                    className={drawerActionClassName}
                  >
                    Choose delivery time
                  </Button>
                </DrawerFooter>
              </>
            ) : (
              <EmptyCart onClose={closeCart} />
            )}
          </DrawerPanel>
        ) : null}

        {activeView === "edit" && editingLine ? (
          <DrawerPanel viewKey={`edit-${editingLine.id}`}>
            <div className="flex flex-col gap-4 px-4 pt-6 pb-4 lg:px-5">
              <div className="flex items-center justify-between gap-4">
                <BackButton onClick={showCart} />
                <CloseButton />
              </div>
              <SheetTitle className="text-xl leading-7 font-bold text-raisin uppercase lg:text-2xl lg:leading-8">
                {editingLine.productTitle}
              </SheetTitle>
            </div>
            <CartLineEditor key={editingLine.id} line={editingLine} onDone={showCart} />
          </DrawerPanel>
        ) : null}

        {activeView === "delivery" ? (
          <DrawerPanel viewKey="delivery">
            <div className="flex flex-col gap-4 px-4 pt-6 pb-4 lg:px-5">
              <div className="flex items-center justify-between gap-4">
                <BackButton onClick={showCart} />
                <CloseButton />
              </div>
              <SheetTitle className="sr-only">Delivery details</SheetTitle>
            </div>
            <DeliveryForm
              onRequiresAuth={closeCart}
              onSuccess={(message) => setView({ name: "success", message })}
            />
          </DrawerPanel>
        ) : null}
      </SheetContent>
    </Sheet>
  )
}
