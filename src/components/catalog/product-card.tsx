import Image from "next/image"
import Link from "next/link"

import { Price } from "@/components/catalog/price"
import { RevealMedia } from "@/components/common/reveal-media"
import { Skeleton } from "@/components/ui/skeleton"
import type { Product } from "@/lib/catalog"
import { cn } from "@/lib/utils"

type ProductCardProps = {
  product: Product
  sizes?: string
  className?: string
  preload?: boolean
  /** Skip scroll observer when the parent already staggers entrance. */
  revealEager?: boolean
  revealDelay?: string
}

export function ProductCard({
  product,
  sizes = "(min-width: 1280px) 25vw, (min-width: 768px) 33vw, 50vw",
  className,
  preload = false,
  revealEager = false,
  revealDelay,
}: ProductCardProps) {
  return (
    <article className={cn("group relative flex flex-col gap-3 lg:gap-4", className)}>
      <RevealMedia
        eager={revealEager}
        style={revealDelay ? { animationDelay: revealDelay } : undefined}
        className="relative aspect-square bg-muted"
      >
        {product.image ? (
          <Image
            src={product.image.url}
            alt={product.image.alt}
            fill
            sizes={sizes}
            preload={preload}
            data-reveal-img
            className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.2,0.7,0.2,1)] group-hover:scale-[1.04] motion-reduce:transition-none"
          />
        ) : (
          <div className="flex size-full items-center justify-center text-xs text-muted-foreground uppercase">
            No image
          </div>
        )}
      </RevealMedia>
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-xs leading-4 font-semibold text-raisin uppercase transition-colors duration-300 group-hover:text-army sm:text-sm lg:text-base lg:leading-6">
          <Link
            href={`/shop/${product.handle}`}
            className="decoration-1 underline-offset-4 group-hover:underline after:absolute after:inset-0 focus-visible:outline-none after:focus-visible:outline-2 after:focus-visible:outline-offset-2 after:focus-visible:outline-army"
          >
            {product.title}
          </Link>
        </h3>
        <Price
          amount={product.price}
          currencyCode={product.currencyCode}
          className="shrink-0 text-base leading-5 lg:text-xl lg:leading-6"
        />
      </div>
    </article>
  )
}

export function ProductCardSkeleton() {
  return (
    <div className="flex flex-col gap-3 lg:gap-4" aria-hidden="true">
      <Skeleton className="aspect-square w-full" />
      <div className="flex items-start justify-between gap-3">
        <Skeleton className="h-4 w-2/3 lg:h-5" />
        <Skeleton className="h-4 w-10 lg:h-5" />
      </div>
    </div>
  )
}
