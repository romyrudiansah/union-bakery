"use client"

import { usePathname } from "next/navigation"
import { useEffect, useState, type ReactNode } from "react"

import { Logo } from "@/components/layout/logo"
import { MobileNav } from "@/components/layout/mobile-nav"
import { navItemClassName } from "@/components/layout/nav-styles"
import { SectionLink } from "@/components/layout/section-link"
import { AUTH_ROUTES, PRIMARY_NAV } from "@/lib/navigation"
import { cn } from "@/lib/utils"

type SiteHeaderProps = {
  cartSlot: ReactNode
  accountSlot: ReactNode
}

function AuthHeader() {
  return (
    <header className="flex h-14 items-center justify-center px-4 lg:h-16 xl:h-18">
      <Logo tone="army" />
    </header>
  )
}

export function SiteHeader({ cartSlot, accountSlot }: SiteHeaderProps) {
  const pathname = usePathname()
  const isOverlay = pathname === "/"
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    if (!isOverlay) return

    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [isOverlay])

  if (AUTH_ROUTES.includes(pathname)) return <AuthHeader />

  return (
    <header
      className={cn(
        "z-40 w-full",
        isOverlay
          ? cn(
              "fixed inset-x-0 top-0 transition-[background-color,backdrop-filter] duration-300",
              scrolled
                ? "bg-army/95 shadow-[0_1px_0_rgb(0_0_0/0.08)] backdrop-blur-sm supports-backdrop-filter:bg-army/90"
                : "bg-transparent",
            )
          : "sticky top-0 bg-army",
      )}
    >
      <div className="flex h-14 items-center justify-between px-4 lg:h-16 lg:px-8 xl:h-18 xl:px-10">
        <Logo />

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-4 xl:gap-6">
            {PRIMARY_NAV.map((item) => {
              const isActive = pathname === item.href
              return (
                <li key={item.href}>
                  <SectionLink
                    href={item.href}
                    aria-current={isActive ? "page" : undefined}
                    className={navItemClassName}
                  >
                    {item.label}
                  </SectionLink>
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

        <div className="flex items-center gap-2 lg:hidden">
          {cartSlot}
          <MobileNav accountSlot={accountSlot} />
        </div>
      </div>
    </header>
  )
}
