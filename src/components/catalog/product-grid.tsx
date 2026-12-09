import { ProductCard, ProductCardSkeleton } from "@/components/catalog/product-card"
import type { Product } from "@/lib/catalog"
import { staggerDelay } from "@/lib/motion"
import { cn } from "@/lib/utils"

const gridClassName =
  "grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 md:gap-x-6 lg:gap-y-10 xl:grid-cols-4"

type ProductGridProps = {
  products: Product[]
  className?: string
  /** Number of leading cards whose images are preloaded (above the fold). */
  preloadCount?: number
}

export function ProductGrid({ products, className, preloadCount = 0 }: ProductGridProps) {
  return (
    <ul className={cn(gridClassName, className)}>
      {products.map((product, index) => (
        <li
          key={product.id}
          className="motion-safe:animate-rise"
          style={{ animationDelay: staggerDelay(index) }}
        >
          <ProductCard
            product={product}
            preload={index < preloadCount}
            revealDelay={staggerDelay(index)}
          />
        </li>
      ))}
    </ul>
  )
}

export function ProductGridSkeleton({
  count = 8,
  className,
}: {
  count?: number
  className?: string
}) {
  return (
    <div role="status" aria-label="Loading products" className={cn(gridClassName, className)}>
      {Array.from({ length: count }, (_, index) => (
        <ProductCardSkeleton key={index} />
      ))}
    </div>
  )
}
