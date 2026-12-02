import { Skeleton } from "@/components/ui/skeleton"

export function ProductDetailSkeleton() {
  return (
    <div role="status" aria-label="Loading product">
      <div className="h-9 bg-army-dark" />
      <div className="grid lg:grid-cols-2">
        <Skeleton className="aspect-square w-full lg:aspect-[4/5] xl:aspect-auto xl:h-[calc(100svh-7.5rem)] xl:min-h-[480px]" />
        <div className="flex flex-col gap-6 px-4 py-8 lg:px-8 lg:py-8 xl:px-10 xl:py-10">
          <div className="flex items-start justify-between gap-4">
            <Skeleton className="h-7 w-2/3" />
            <Skeleton className="h-7 w-14" />
          </div>
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-24" />
          <div className="grid grid-cols-4 gap-3">
            {Array.from({ length: 4 }, (_, index) => (
              <Skeleton key={index} className="h-14 lg:h-[72px]" />
            ))}
          </div>
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
      </div>
    </div>
  )
}
