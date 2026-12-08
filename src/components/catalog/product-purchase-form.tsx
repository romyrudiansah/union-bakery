"use client"

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useTransition,
  type FormEvent,
  type ReactNode,
} from "react"
import { toast } from "sonner"

import { useCartDrawer } from "@/components/cart/cart-drawer-provider"
import { OptionalMessageField } from "@/components/catalog/optional-message-field"
import { Price } from "@/components/catalog/price"
import { QuantityStepper } from "@/components/catalog/quantity-stepper"
import { VariantPicker } from "@/components/catalog/variant-picker"
import { Button } from "@/components/ui/button"
import type { ActionResult } from "@/lib/action-result"
import { getDefaultVariant, type ProductDetailView } from "@/lib/catalog"
import { cn } from "@/lib/utils"
import {
  addToCartSchema,
  CAKE_WORDING_MAX,
  GREETING_CARD_MAX,
  QUANTITY_MAX,
  QUANTITY_MIN,
  type AddToCartData,
} from "@/lib/validation"

type FieldErrors = Partial<Record<keyof AddToCartData, string>>

type ProductPurchaseFormProps = {
  product: ProductDetailView
  onAddToCart: (data: AddToCartData) => Promise<ActionResult<unknown>>
  /** Static content rendered between the options and the sticky purchase bar. */
  children?: ReactNode
}

const ADDED_FEEDBACK_MS = 450

export function ProductPurchaseForm({ product, onAddToCart, children }: ProductPurchaseFormProps) {
  const [variantId, setVariantId] = useState(() => getDefaultVariant(product.variants)?.id ?? "")
  const [quantity, setQuantity] = useState(QUANTITY_MIN)
  const [wordingEnabled, setWordingEnabled] = useState(false)
  const [cakeWording, setCakeWording] = useState("")
  const [greetingEnabled, setGreetingEnabled] = useState(false)
  const [greetingCard, setGreetingCard] = useState("")
  const [errors, setErrors] = useState<FieldErrors>({})
  const [justAdded, setJustAdded] = useState(false)
  const [isPending, startTransition] = useTransition()
  const { openCart } = useCartDrawer()
  const openCartTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    return () => {
      if (openCartTimeoutRef.current) clearTimeout(openCartTimeoutRef.current)
    }
  }, [])

  const selectedVariant = useMemo(
    () => product.variants.find((variant) => variant.id === variantId) ?? null,
    [product.variants, variantId],
  )
  const isAvailable = selectedVariant?.available ?? false

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!isAvailable || isPending || justAdded) return

    const parsed = addToCartSchema.safeParse({
      variantId,
      quantity,
      cakeWording: wordingEnabled ? cakeWording : undefined,
      greetingCard: greetingEnabled ? greetingCard : undefined,
    })

    if (!parsed.success) {
      const fieldErrors: FieldErrors = {}
      for (const issue of parsed.error.issues) {
        const field = issue.path[0] as keyof AddToCartData | undefined
        if (field && !fieldErrors[field]) fieldErrors[field] = issue.message
      }
      setErrors(fieldErrors)
      return
    }

    setErrors({})

    startTransition(async () => {
      const result = await onAddToCart(parsed.data)
      if (!result.ok) {
        toast.error(result.error)
        return
      }
      toast.success(`${product.title} added to your cart.`)
      setJustAdded(true)
      openCartTimeoutRef.current = setTimeout(() => {
        openCart()
        setJustAdded(false)
        openCartTimeoutRef.current = null
      }, ADDED_FEEDBACK_MS)
    })
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-1 flex-col">
      <div className="flex flex-col gap-6 px-4 py-8 lg:px-8 lg:py-8 xl:px-10 xl:py-10">
        <div className="flex flex-col gap-2 border-b border-raisin/15 pb-6">
          <div className="flex items-start justify-between gap-4">
            <h1 className="text-xl leading-7 font-bold text-raisin uppercase lg:text-2xl lg:leading-8">
              {product.title}
            </h1>
            {selectedVariant ? (
              <Price
                key={`${selectedVariant.id}-${selectedVariant.price}`}
                amount={selectedVariant.price}
                currencyCode={selectedVariant.currencyCode}
                className="shrink-0 text-xl leading-7 motion-safe:animate-soft-pop lg:text-2xl lg:leading-8"
              />
            ) : null}
          </div>
          {product.description ? (
            <p className="text-sm leading-5 text-muted-foreground">{product.description}</p>
          ) : null}
        </div>

        {product.optionName ? (
          <div className="border-b border-dashed border-raisin/30 pb-6">
            <VariantPicker
              name="variant"
              legend={product.optionName === "Size" ? "Cake size" : product.optionName}
              variants={product.variants}
              value={variantId}
              onChange={setVariantId}
            />
            {errors.variantId ? (
              <p role="alert" className="mt-2 text-xs text-destructive">
                {errors.variantId}
              </p>
            ) : null}
          </div>
        ) : null}

        <div className="border-b border-dashed border-raisin/30 pb-6">
          <OptionalMessageField
            label="Add cake wording"
            maxLength={CAKE_WORDING_MAX}
            enabled={wordingEnabled}
            onEnabledChange={setWordingEnabled}
            value={cakeWording}
            onValueChange={setCakeWording}
            placeholder="e.g. Happy Birthday, Sarah!"
            error={errors.cakeWording}
          />
        </div>

        <div className="border-b border-raisin/15 pb-6">
          <OptionalMessageField
            label="Add greeting card"
            maxLength={GREETING_CARD_MAX}
            enabled={greetingEnabled}
            onEnabledChange={setGreetingEnabled}
            value={greetingCard}
            onValueChange={setGreetingCard}
            placeholder="Write a message for the greeting card"
            multiline
            error={errors.greetingCard}
          />
        </div>

        {children}
      </div>

      <div className="sticky bottom-0 z-10 mt-auto border-t border-raisin/10 bg-background/95 px-4 py-3 backdrop-blur-sm lg:px-8 lg:py-4 xl:px-10">
        <div className="flex items-center justify-between gap-4 border border-raisin/15 bg-white px-4 py-3 lg:px-6">
          <div className="flex flex-col gap-1">
            <span className="text-[10px] leading-3 font-medium tracking-wide text-muted-foreground uppercase">
              Quantity
            </span>
            <QuantityStepper
              value={quantity}
              onChange={setQuantity}
              min={QUANTITY_MIN}
              max={QUANTITY_MAX}
              disabled={!isAvailable || isPending || justAdded}
            />
          </div>
          <Button
            type="submit"
            disabled={!isAvailable || isPending || justAdded}
            className={cn(
              "h-11 min-w-28 px-6 text-xs font-bold tracking-wide uppercase",
              justAdded && "motion-safe:animate-cart-pop",
            )}
          >
            {isAvailable
              ? isPending
                ? "Adding…"
                : justAdded
                  ? "Added"
                  : "Add to cart"
              : "Sold out"}
          </Button>
        </div>
        {!isAvailable ? (
          <p role="status" className="mt-2 text-xs text-muted-foreground">
            This {product.optionName ? "size" : "cake"} is currently out of stock.
          </p>
        ) : null}
      </div>
    </form>
  )
}
