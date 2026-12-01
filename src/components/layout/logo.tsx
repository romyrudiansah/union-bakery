import Image from "next/image"
import Link from "next/link"

import { cn } from "@/lib/utils"

type LogoProps = {
  className?: string
}

export function Logo({ className }: LogoProps) {
  return (
    <Link
      href="/"
      className={cn(
        "inline-flex shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white",
        className,
      )}
    >
      <Image
        src="/brand/union-bakery-logo.svg"
        alt="Union Bakery home"
        width={136}
        height={48}
        loading="eager"
        className="h-8 w-auto lg:h-12"
      />
    </Link>
  )
}
