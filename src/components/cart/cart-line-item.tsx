"use client"

import Image from "next/image"
import { useEffect, useRef, useState, useTransition } from "react"
import { toast } from "sonner"

import { removeCartLineAction, updateCartLineAction } from "@/actions/cart"
import { Price } from "@/components/catalog/price"
import { QuantityStepper } from "@/components/catalog/quantity-stepper"
import type { CartLineView } from "@/lib/cart"
import { QUANTITY_MAX, QUANTITY_MIN } from "@/lib/validation"

/** The API allows ~3 line updates per 2 s, so quantity clicks are batched. */
const QUANTITY_DEBOUNCE_MS = 600

type CartLineItemProps = {
  line: CartLineView
  onEdit: (lineId: string) => void
}

const linkButtonClassName =
  "text-[10px] leading-4 font-bold tracking-wide uppercase underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-army disabled:opacity-40"

export function CartLineItem({ line, onEdit }: CartLineItemProps) {
  const [quantity, setQuantity] = useState(line.quantity)
  const [isPending, startTransition] = useTransition()
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(
    () => () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    },
    [],
  )

  const commitQuantity = (nextQuantity: number) => {
    startTransition(async () => {
      const result = await updateCartLineAction({
        lineId: line.id,
        quantity: nextQuantity,
        cakeWording: line.cakeWording ?? undefined,
        greetingCard: line.greetingCard ?? undefined,
      })
      if (!result.ok) {
        setQuantity(line.quantity)
        toast.error(result.error)
      }
    })
  }

  const handleQuantityChange = (nextQuantity: number) => {
    setQuantity(nextQuantity)
    if (timerRef.current) clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => commitQuantity(nextQuantity), QUANTITY_DEBOUNCE_MS)
  }

  const handleRemove = () => {
    if (timerRef.current) clearTimeout(timerRef.current)
    startTransition(async () => {
      const result = await removeCartLineAction({ lineId: line.id })
      if (result.ok) toast.success(`${line.productTitle} removed from your cart.`)
      else toast.error(result.error)
    })
  }

  return (
    <li
      aria-busy={isPending}
      className="flex gap-4 border-b border-raisin/10 py-4 transition-opacity aria-busy:opacity-60"
    >
      <div className="relative size-20 shrink-0 overflow-hidden bg-muted">
        {line.image ? (
          <Image
            src={line.image.url}
            alt={line.image.alt}
            fill
            sizes="80px"
            className="object-cover"
          />
        ) : null}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex items-start justify-between gap-3">
          <p className="text-xs leading-4 font-semibold uppercase">{line.productTitle}</p>
          <Price
            amount={line.lineTotal}
            currencyCode={line.currencyCode}
            className="shrink-0 text-base leading-5"
          />
        </div>
        {line.sizeLabel ? (
          <p className="text-xs leading-4 text-muted-foreground">Size: {line.sizeLabel}</p>
        ) : null}
        {line.cakeWording ? (
          <p className="text-xs leading-4 break-words text-muted-foreground">
            Cake wording: “{line.cakeWording}”
          </p>
        ) : null}
        {line.greetingCard ? (
          <p className="text-xs leading-4 break-words text-muted-foreground">
            Greeting card: “{line.greetingCard}”
          </p>
        ) : null}
        {!line.available ? (
          <p className="text-xs leading-4 font-semibold text-destructive">No longer available</p>
        ) : null}
        <div className="mt-2 flex items-center justify-between gap-3">
          <QuantityStepper
            value={quantity}
            onChange={handleQuantityChange}
            min={QUANTITY_MIN}
            max={QUANTITY_MAX}
            label={`Quantity for ${line.productTitle}`}
          />
          <div className="flex items-center gap-3">
            <button
              type="button"
              className={linkButtonClassName}
              onClick={() => onEdit(line.id)}
              disabled={isPending}
              aria-label={`Edit ${line.productTitle}`}
            >
              Edit
            </button>
            <span aria-hidden="true" className="text-[10px]">
              •
            </span>
            <button
              type="button"
              className={linkButtonClassName}
              onClick={handleRemove}
              disabled={isPending}
              aria-label={`Remove ${line.productTitle}`}
            >
              Remove
            </button>
          </div>
        </div>
      </div>
    </li>
  )
}
