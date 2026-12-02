import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { Suspense } from "react"

import { addToCartAction } from "@/actions/cart"
import { Breadcrumbs } from "@/components/catalog/breadcrumbs"
import { ProductDetailSkeleton } from "@/components/catalog/product-detail-skeleton"
import { ProductGallery } from "@/components/catalog/product-gallery"
import { ProductPurchaseForm } from "@/components/catalog/product-purchase-form"
import { TermsAndConditions } from "@/components/catalog/terms-and-conditions"
import { getProductByHandle, getProducts } from "@/lib/api/products"

/**
 * The API allows ~3 reads/second. Prerender only the Home signature cakes; every other
 * product page renders on first request and is then cached (ISR via Cache Components).
 */
const PRERENDERED_PRODUCT_COUNT = 1

export async function generateStaticParams() {
  const products = await getProducts()
  return products.slice(0, PRERENDERED_PRODUCT_COUNT).map((product) => ({ handle: product.handle }))
}

export async function generateMetadata({ params }: PageProps<"/shop/[handle]">): Promise<Metadata> {
  const { handle } = await params
  const product = await getProductByHandle(handle).catch(() => null)
  if (!product) return { title: "Cake not found" }

  return {
    title: product.title,
    description: product.description || undefined,
    openGraph: product.images[0] ? { images: [{ url: product.images[0].url }] } : undefined,
  }
}

async function ProductDetails({ params }: Pick<PageProps<"/shop/[handle]">, "params">) {
  const { handle } = await params
  const product = await getProductByHandle(handle)
  if (!product) notFound()

  return (
    <>
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Shop", href: "/shop" },
          { label: product.title },
        ]}
      />
      <div className="grid lg:grid-cols-2">
        <div className="motion-safe:animate-rise lg:sticky lg:top-16 lg:self-start xl:top-18">
          <ProductGallery images={product.images} title={product.title} />
        </div>
        <div className="motion-safe:animate-rise motion-safe:[animation-delay:120ms]">
          <ProductPurchaseForm product={product} onAddToCart={addToCartAction}>
            <TermsAndConditions />
          </ProductPurchaseForm>
        </div>
      </div>
    </>
  )
}

export default function ProductPage({ params }: PageProps<"/shop/[handle]">) {
  return (
    <Suspense fallback={<ProductDetailSkeleton />}>
      <ProductDetails params={params} />
    </Suspense>
  )
}
