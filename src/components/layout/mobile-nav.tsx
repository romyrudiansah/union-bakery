"use client"

import { MenuIcon, XIcon } from "lucide-react"
import { usePathname } from "next/navigation"
import { useState, type ReactNode } from "react"

import { navItemClassName } from "@/components/layout/nav-styles"
import { SectionLink } from "@/components/layout/section-link"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { PRIMARY_NAV } from "@/lib/navigation"
import { staggerDelay } from "@/lib/motion"

type MobileNavProps = {
  accountSlot: ReactNode
}

export function MobileNav({ accountSlot }: MobileNavProps) {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        className="-mr-2 inline-flex size-11 items-center justify-center text-white focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-white"
      >
        {open ? (
          <XIcon className="size-5" aria-hidden="true" />
        ) : (
          <MenuIcon className="size-5" aria-hidden="true" />
        )}
      </SheetTrigger>
      <SheetContent side="right" className="w-full max-w-xs border-none bg-army text-white">
        <SheetTitle className="sr-only">Menu</SheetTitle>
        <SheetDescription className="sr-only">Site navigation</SheetDescription>
        <nav aria-label="Mobile" className="mt-16 px-6">
          {/* Close the sheet when any link inside is activated (including slotted ones). */}
          <ul
            key={open ? "open" : "closed"}
            className="flex flex-col gap-6"
            onClick={(event) => {
              if ((event.target as HTMLElement).closest("a")) setOpen(false)
            }}
          >
            {PRIMARY_NAV.map((item, index) => {
              const isActive = pathname === item.href
              return (
                <li
                  key={item.href}
                  className="motion-safe:animate-rise"
                  style={{ animationDelay: staggerDelay(index) }}
                >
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
            <li
              className="motion-safe:animate-rise"
              style={{ animationDelay: staggerDelay(PRIMARY_NAV.length) }}
            >
              {accountSlot}
            </li>
          </ul>
        </nav>
      </SheetContent>
    </Sheet>
  )
}
