"use client"

import { useCartDrawer } from "@/components/cart/cart-drawer-provider"
import { navItemClassName } from "@/components/layout/nav-styles"

export function CartButton({ count }: { count: number }) {
  const { openCart } = useCartDrawer()
  const label = count > 0 ? `Cart, ${count} ${count === 1 ? "item" : "items"}` : "Cart, empty"

  return (
    <button
      type="button"
      onClick={() => openCart()}
      aria-label={label}
      aria-haspopup="dialog"
      className={navItemClassName}
    >
      Cart{count > 0 ? ` (${count})` : ""}
    </button>
  )
}
