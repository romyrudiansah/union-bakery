import Image from "next/image"
import Link from "next/link"

import { cn } from "@/lib/utils"

type LogoProps = {
  tone?: "light" | "army"
  className?: string
}

const LOGO_SRC = {
  light: "/brand/union-bakery-logo.svg",
  army: "/brand/union-bakery-logo-army.svg",
} as const

export function Logo({ tone = "light", className }: LogoProps) {
  return (
    <Link
      href="/"
      className={cn(
        "inline-flex shrink-0 transition-opacity duration-300 hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-4",
        tone === "light" ? "focus-visible:outline-white" : "focus-visible:outline-army",
        className,
      )}
    >
      <Image
        src={LOGO_SRC[tone]}
        alt="Union Bakery home"
        width={136}
        height={48}
        loading="eager"
        className="h-8 w-auto lg:h-10 xl:h-12"
      />
    </Link>
  )
}
