"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import type { ReactNode } from "react"

import { Logo } from "@/components/layout/logo"
import { MobileNav } from "@/components/layout/mobile-nav"
import { navItemClassName } from "@/components/layout/nav-styles"
import { PRIMARY_NAV } from "@/lib/navigation"
import { cn } from "@/lib/utils"

type SiteHeaderProps = {
  cartSlot: ReactNode
  accountSlot: ReactNode
}

export function SiteHeader({ cartSlot, accountSlot }: SiteHeaderProps) {
  const pathname = usePathname()
  const isOverlay = pathname === "/"

  return (
    <header
      className={cn(
        "z-40 w-full",
        isOverlay ? "absolute inset-x-0 top-0 bg-transparent" : "sticky top-0 bg-army",
      )}
    >
      <div className="flex h-14 items-center justify-between px-4 lg:h-18 lg:px-10">
        <Logo />

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-6">
            {PRIMARY_NAV.map((item) => {
              const isActive = pathname === item.href
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={isActive ? "page" : undefined}
                    className={cn(navItemClassName, isActive && "underline")}
                  >
                    {item.label}
                  </Link>
                </li>
              )
            })}
            <li aria-hidden="true" className="text-xs text-white">
              •
            </li>
            <li>{cartSlot}</li>
            <li>{accountSlot}</li>
          </ul>
        </nav>

        <div className="flex items-center gap-4 lg:hidden">
          {cartSlot}
          <MobileNav accountSlot={accountSlot} />
        </div>
      </div>
    </header>
  )
}
