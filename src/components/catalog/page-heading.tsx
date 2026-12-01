import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

type PageHeadingProps = {
  children: ReactNode
  as?: "h1" | "h2"
  id?: string
  className?: string
}

export function PageHeading({ children, as: Tag = "h1", id, className }: PageHeadingProps) {
  return (
    <Tag
      id={id}
      className={cn(
        "text-2xl leading-8 font-bold text-raisin uppercase lg:text-[32px] lg:leading-10",
        className,
      )}
    >
      {children}
    </Tag>
  )
}

export function PriceNote({ className }: { className?: string }) {
  return (
    <p className={cn("font-serif text-base leading-6 italic opacity-50 lg:text-lg", className)}>
      *All prices shown are in thousands of rupiah
    </p>
  )
}
