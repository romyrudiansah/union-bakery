"use client"

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react"

export type CartDrawerView =
  | { name: "cart" }
  | { name: "edit"; lineId: string }
  | { name: "delivery" }
  | { name: "success"; message?: string }

type CartDrawerContextValue = {
  isOpen: boolean
  view: CartDrawerView
  openCart: (view?: CartDrawerView) => void
  closeCart: () => void
  setView: (view: CartDrawerView) => void
}

const CART_VIEW: CartDrawerView = { name: "cart" }

const noop = () => undefined

const fallbackContext: CartDrawerContextValue = {
  isOpen: false,
  view: CART_VIEW,
  openCart: noop,
  closeCart: noop,
  setView: noop,
}

const CartDrawerContext = createContext<CartDrawerContextValue>(fallbackContext)

export function CartDrawerProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false)
  const [view, setView] = useState<CartDrawerView>(CART_VIEW)

  const openCart = useCallback((nextView: CartDrawerView = CART_VIEW) => {
    setView(nextView)
    setIsOpen(true)
  }, [])

  const closeCart = useCallback(() => {
    setIsOpen(false)
    setView(CART_VIEW)
  }, [])

  const value = useMemo(
    () => ({ isOpen, view, openCart, closeCart, setView }),
    [isOpen, view, openCart, closeCart],
  )

  return <CartDrawerContext value={value}>{children}</CartDrawerContext>
}

export function useCartDrawer(): CartDrawerContextValue {
  return useContext(CartDrawerContext)
}
