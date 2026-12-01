import "server-only"

import { cacheLife, cacheTag } from "next/cache"

import { toProduct, toProductDetail, type Product, type ProductDetailView } from "@/lib/catalog"

import { apiFetch } from "./client"
import type { ProductDetail, ProductSummary } from "./types"

export const PRODUCTS_CACHE_TAG = "products"

export async function getProducts(): Promise<Product[]> {
  "use cache"
  cacheLife("hours")
  cacheTag(PRODUCTS_CACHE_TAG)

  const products = await apiFetch<ProductSummary[] | null>("/all-products")
  return (products ?? []).map(toProduct)
}

export async function getProductByHandle(handle: string): Promise<ProductDetailView | null> {
  "use cache"
  cacheLife("hours")
  cacheTag(PRODUCTS_CACHE_TAG, `product:${handle}`)

  const product = await apiFetch<ProductDetail | null>(`/product/${encodeURIComponent(handle)}`)
  return product ? toProductDetail(product, handle) : null
}
