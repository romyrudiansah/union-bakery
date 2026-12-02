import { ProductGridSkeleton } from "@/components/catalog/product-grid"
import { Skeleton } from "@/components/ui/skeleton"

export default function ShopLoading() {
  return (
    <div className="px-4 pt-8 pb-16 lg:px-8 lg:pt-12 lg:pb-20 xl:px-10 xl:pt-15 xl:pb-25">
      <div className="mb-6 flex flex-col gap-2 lg:mb-8">
        <Skeleton className="h-8 w-72 lg:h-10" />
        <Skeleton className="h-5 w-56" />
      </div>
      <ProductGridSkeleton />
    </div>
  )
}
