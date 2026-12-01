export type Money = {
  amount: string
  currencyCode: string
}

export type ApiImage = {
  id: string
  url: string
  width: number
  height: number
  altText?: string | null
}

export type ProductSummary = {
  id: string
  title: string
  handle: string
  priceRange: { maxVariantPrice: Money }
  media: { nodes: { id: string; previewImage: ApiImage | null }[] }
}

export type ProductVariant = {
  id: string
  title: string
  availableForSale: boolean
  selectedOptions: { name: string; value: string }[]
  price: Money
}

export type ProductOption = {
  name: string
  optionValues: { id: string; name: string }[]
}

export type ProductDetail = {
  id: string
  title: string
  description: string
  variants: { nodes: ProductVariant[] }
  options: ProductOption[]
  images: { nodes: ApiImage[] }
}

export type CartLineAttribute = {
  key: string
  value: string
}

export type CartLine = {
  id: string
  quantity: number
  attributes: CartLineAttribute[]
  merchandise: {
    id: string
    title: string
    availableForSale: boolean
    price: Money
    product: { title: string }
    image: ApiImage | null
  }
}

export type Cart = {
  id: string
  buyerIdentity: {
    customer: { email: string; firstName: string; lastName: string } | null
  } | null
  lines: { nodes: CartLine[] }
  cost: { subtotalAmount: { amount: number | string; currencyCode: string } }
}

export type AuthToken = {
  accessToken: string
  expiresAt: string
}

export type Customer = {
  id: string
  firstName: string
  lastName: string
  email: string
  displayName: string
}

export type ApiFieldError = {
  error?: string
  message: string
}

export type ApiSuccessEnvelope<T> = {
  success: true
  data: T
}

export type ApiErrorEnvelope = {
  success: false
  message?: string
  code?: number
  errors?: ApiFieldError[] | null
}

export type ApiEnvelope<T> = ApiSuccessEnvelope<T> | ApiErrorEnvelope
