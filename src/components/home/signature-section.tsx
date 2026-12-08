import Link from "next/link"
import { Suspense } from "react"

import { PageHeading } from "@/components/catalog/page-heading"
import { ProductCard, ProductCardSkeleton } from "@/components/catalog/product-card"
import { StatusMessage } from "@/components/common/status-message"
import { getProducts } from "@/lib/api/products"
import type { Product } from "@/lib/catalog"
import { HOME_CONTENT } from "@/lib/home-content"
import { staggerDelay } from "@/lib/motion"
import { cn } from "@/lib/utils"

const { title, cta, productCount } = HOME_CONTENT.signature

const listClassName =
  "-mx-4 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 pb-2 lg:-mx-8 lg:scroll-px-8 lg:px-8 xl:mx-0 xl:grid xl:grid-cols-4 xl:gap-6 xl:overflow-visible xl:px-0 xl:pb-0"
const itemClassName = "w-4/5 shrink-0 snap-start sm:w-[45%] md:w-[31%] xl:w-auto"

const ctaClassName =
  "nav-underline text-sm leading-5 font-bold text-army uppercase focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-army"

async function loadSignatureProducts(): Promise<Product[] | null> {
  try {
    return (await getProducts()).slice(0, productCount)
  } catch {
    return null
  }
}

async function SignatureProducts() {
  const products = await loadSignatureProducts()

  if (products === null) {
    return (
      <StatusMessage
        role="alert"
        title="We couldn't load our cakes"
        description="Please refresh the page or visit the shop in a moment."
      />
    )
  }

  if (products.length === 0) {
    return (
      <StatusMessage
        title="No cakes available yet"
        description="Our signature cakes are being restocked. Please check back soon."
      />
    )
  }

  return (
    <ul className={listClassName}>
      {products.map((product, index) => (
        <li
          key={product.id}
          className={cn(itemClassName, "motion-safe:animate-rise")}
          style={{ animationDelay: staggerDelay(index) }}
        >
          <ProductCard
            product={product}
            sizes="(min-width: 1280px) 25vw, (min-width: 768px) 31vw, 80vw"
            revealDelay={staggerDelay(index)}
          />
        </li>
      ))}
    </ul>
  )
}

function SignatureProductsSkeleton() {
  return (
    <div role="status" aria-label="Loading products" className={listClassName}>
      {Array.from({ length: productCount }, (_, index) => (
        <div key={index} className={itemClassName}>
          <ProductCardSkeleton />
        </div>
      ))}
    </div>
  )
}

export function SignatureSection() {
  return (
    <section
      aria-labelledby="signature-title"
      className="px-4 py-12 lg:px-8 lg:py-16 xl:px-10 xl:py-20"
    >
      <div className="reveal-on-scroll">
        <div className="mb-6 flex items-center justify-between gap-6">
          <PageHeading as="h2" id="signature-title">
            {title}
          </PageHeading>
          <Link href={cta.href} className={`hidden lg:inline ${ctaClassName}`}>
            {cta.label}
          </Link>
        </div>
        <Suspense fallback={<SignatureProductsSkeleton />}>
          <SignatureProducts />
        </Suspense>
        <Link
          href={cta.href}
          className="mt-6 flex h-12 items-center justify-center bg-army text-sm font-bold text-white uppercase transition-[background-color,transform] duration-200 hover:bg-army-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-army motion-safe:active:translate-y-px lg:hidden"
        >
          {cta.label}
        </Link>
      </div>
    </section>
  )
}
