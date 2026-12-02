import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

export const drawerActionClassName = "h-12 w-full text-sm font-bold uppercase"

type DrawerFooterProps = {
  children: ReactNode
  className?: string
}

export function DrawerFooter({ children, className }: DrawerFooterProps) {
  return (
    <div className={cn("mt-auto flex flex-col gap-4 px-4 py-4 lg:px-5", className)}>{children}</div>
  )
}
