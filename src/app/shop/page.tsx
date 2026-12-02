import type { Metadata } from "next"
import Link from "next/link"
import { Suspense } from "react"

import { PageHeading, PriceNote } from "@/components/catalog/page-heading"
import { ProductGrid, ProductGridSkeleton } from "@/components/catalog/product-grid"
import { StatusMessage } from "@/components/common/status-message"
import { getProducts } from "@/lib/api/products"

export const metadata: Metadata = {
  title: "Shop",
  description: "Browse Union Bakery's handcrafted signature cakes.",
}

async function ShopProducts() {
  const products = await getProducts()

  if (products.length === 0) {
    return (
      <StatusMessage
        title="No cakes available"
        description="Our signature cakes are being restocked. Please check back soon."
        action={
          <Link href="/" className="text-sm font-bold text-army uppercase underline">
            Back to home
          </Link>
        }
      />
    )
  }

  return <ProductGrid products={products} preloadCount={4} />
}

export default function ShopPage() {
  return (
    <div className="px-4 pt-8 pb-16 lg:px-8 lg:pt-12 lg:pb-20 xl:px-10 xl:pt-15 xl:pb-25">
      <div className="mb-6 flex flex-col gap-1 motion-safe:animate-rise lg:mb-8">
        <PageHeading>Handcrafted Signature Cakes</PageHeading>
        <PriceNote />
      </div>
      <Suspense fallback={<ProductGridSkeleton />}>
        <ShopProducts />
      </Suspense>
    </div>
  )
}
