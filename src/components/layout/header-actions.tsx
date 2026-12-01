import Link from "next/link"

import { navItemClassName } from "@/components/layout/nav-styles"

export function AccountLink() {
  return (
    <Link href="/account" className={navItemClassName}>
      Account
    </Link>
  )
}
