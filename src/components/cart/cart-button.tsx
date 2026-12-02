"use client"

import { useEffect, useRef, useState } from "react"

import { useCartDrawer } from "@/components/cart/cart-drawer-provider"
import { navItemClassName } from "@/components/layout/nav-styles"
import { cn } from "@/lib/utils"

export function CartButton({ count }: { count: number }) {
  const { openCart } = useCartDrawer()
  const previousCount = useRef(count)
  const [popKey, setPopKey] = useState(0)

  useEffect(() => {
    if (count > previousCount.current) setPopKey((key) => key + 1)
    previousCount.current = count
  }, [count])

  const label = count > 0 ? `Cart, ${count} ${count === 1 ? "item" : "items"}` : "Cart, empty"

  return (
    <button
      type="button"
      onClick={() => openCart()}
      aria-label={label}
      aria-haspopup="dialog"
      className={cn(navItemClassName, "inline-flex min-h-10 items-center px-2 lg:min-h-0 lg:px-0")}
    >
      <span
        key={popKey}
        className={popKey > 0 ? "inline-block motion-safe:animate-cart-pop" : undefined}
      >
        Cart{count > 0 ? ` (${count})` : ""}
      </span>
    </button>
  )
}
