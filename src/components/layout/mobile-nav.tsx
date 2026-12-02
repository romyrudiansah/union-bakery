"use client"

import { MenuIcon } from "lucide-react"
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

type MobileNavProps = {
  accountSlot: ReactNode
}

export function MobileNav({ accountSlot }: MobileNavProps) {
  const [open, setOpen] = useState(false)

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        aria-label="Open menu"
        className="-mr-2 inline-flex size-11 items-center justify-center text-white focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-white"
      >
        <MenuIcon className="size-5" aria-hidden="true" />
      </SheetTrigger>
      <SheetContent side="right" className="w-full max-w-xs border-none bg-army text-white">
        <SheetTitle className="sr-only">Menu</SheetTitle>
        <SheetDescription className="sr-only">Site navigation</SheetDescription>
        <nav aria-label="Mobile" className="mt-16 px-6">
          {/* Close the sheet when any link inside is activated (including slotted ones). */}
          <ul
            className="flex flex-col gap-6"
            onClick={(event) => {
              if ((event.target as HTMLElement).closest("a")) setOpen(false)
            }}
          >
            {PRIMARY_NAV.map((item) => (
              <li key={item.href}>
                <SectionLink href={item.href} className={navItemClassName}>
                  {item.label}
                </SectionLink>
              </li>
            ))}
            <li>{accountSlot}</li>
          </ul>
        </nav>
      </SheetContent>
    </Sheet>
  )
}
