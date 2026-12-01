import type { ApiImage, ProductDetail, ProductSummary, ProductVariant } from "@/lib/api/types"

const DEFAULT_VARIANT_TITLE = "Default Title"
const NUMERIC_SIZE = /^\d+(\.\d+)?$/

export type ProductImage = {
  url: string
  width: number
  height: number
  alt: string
}

export type Product = {
  id: string
  handle: string
  title: string
  price: number
  currencyCode: string
  image: ProductImage | null
}

export type ProductVariantOption = {
  id: string
  label: string
  unit: string | null
  available: boolean
  price: number
  currencyCode: string
}

export type ProductDetailView = {
  id: string
  handle: string
  title: string
  description: string
  images: ProductImage[]
  optionName: string | null
  variants: ProductVariantOption[]
}

function toNumber(amount: string): number {
  const value = Number.parseFloat(amount)
  return Number.isFinite(value) ? value : 0
}

function toImage(image: ApiImage | null | undefined, fallbackAlt: string): ProductImage | null {
  if (!image?.url) return null
  return {
    url: image.url,
    width: image.width,
    height: image.height,
    alt: image.altText?.trim() || fallbackAlt,
  }
}

export function toProduct(summary: ProductSummary): Product {
  const preview = summary.media.nodes.find((node) => node.previewImage)?.previewImage
  return {
    id: summary.id,
    handle: summary.handle,
    title: summary.title,
    price: toNumber(summary.priceRange.maxVariantPrice.amount),
    currencyCode: summary.priceRange.maxVariantPrice.currencyCode,
    image: toImage(preview, summary.title),
  }
}

function toVariantOption(variant: ProductVariant): ProductVariantOption {
  const value = variant.selectedOptions[0]?.value ?? variant.title
  const isNumericSize = NUMERIC_SIZE.test(value)
  return {
    id: variant.id,
    label: value,
    unit: isNumericSize ? "cm" : null,
    available: variant.availableForSale,
    price: toNumber(variant.price.amount),
    currencyCode: variant.price.currencyCode,
  }
}

export function toProductDetail(detail: ProductDetail, handle: string): ProductDetailView {
  const variants = detail.variants.nodes.map(toVariantOption)
  const hasRealOptions = !(
    detail.variants.nodes.length === 1 && detail.variants.nodes[0]?.title === DEFAULT_VARIANT_TITLE
  )

  return {
    id: detail.id,
    handle,
    title: detail.title,
    description: detail.description.trim(),
    images: detail.images.nodes
      .map((image) => toImage(image, detail.title))
      .filter((image): image is ProductImage => image !== null),
    optionName: hasRealOptions ? (detail.options[0]?.name ?? "Size") : null,
    variants,
  }
}

/** Default selection: the first variant that can be purchased, else the first one. */
export function getDefaultVariant(variants: ProductVariantOption[]): ProductVariantOption | null {
  return variants.find((variant) => variant.available) ?? variants[0] ?? null
}
