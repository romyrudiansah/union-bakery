import Link from "next/link"

import { navItemClassName } from "@/components/layout/nav-styles"

export function CartLink() {
  return (
    <Link href="/shop" className={navItemClassName}>
      Cart
    </Link>
  )
}

export function AccountLink() {
  return (
    <Link href="/login" className={navItemClassName}>
      Account
    </Link>
  )
}
