"use client"

import Image from "next/image"
import { useTransition } from "react"
import { toast } from "sonner"

import { removeCartLineAction } from "@/actions/cart"
import { Price } from "@/components/catalog/price"
import { describeCartLine, type CartLineView } from "@/lib/cart"
import { staggerDelay } from "@/lib/motion"
import { cn } from "@/lib/utils"

type CartLineItemProps = {
  line: CartLineView
  onEdit: (lineId: string) => void
  enterIndex?: number
}

const linkButtonClassName =
  "text-xs leading-4 font-medium text-raisin uppercase underline-offset-4 transition-colors hover:text-army hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-army disabled:pointer-events-none disabled:opacity-40"

export function CartLineItem({ line, onEdit, enterIndex = 0 }: CartLineItemProps) {
  const [isPending, startTransition] = useTransition()
  const summary = describeCartLine(line)

  const handleRemove = () => {
    startTransition(async () => {
      const result = await removeCartLineAction({ lineId: line.id })
      if (result.ok) toast.success(`${line.productTitle} removed from your cart.`)
      else toast.error(result.error)
    })
  }

  return (
    <li
      aria-busy={isPending}
      className={cn(
        "flex gap-4 border-b border-dashed border-raisin/30 py-4 transition-opacity last:border-b-0 aria-busy:opacity-60 motion-safe:animate-rise",
      )}
      style={{ animationDelay: staggerDelay(enterIndex) }}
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
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-3">
          <p className="text-sm leading-5 font-semibold text-raisin uppercase">
            {line.productTitle}
          </p>
          <Price
            amount={line.lineTotal}
            currencyCode={line.currencyCode}
            className="shrink-0 text-base leading-5"
          />
        </div>
        {summary ? (
          <p className="mt-1 text-xs leading-4 break-words text-muted-foreground">{summary}</p>
        ) : null}
        {!line.available ? (
          <p className="mt-1 text-xs leading-4 font-semibold text-destructive">
            No longer available
          </p>
        ) : null}
        <div className="mt-auto flex items-center justify-between gap-3 pt-3">
          <p className="text-sm leading-5 text-raisin">
            <span className="font-display">{line.quantity}</span>
            <span aria-hidden="true">x</span>
            <span className="sr-only"> in cart</span>
          </p>
          <div className="flex items-center gap-4">
            <button
              type="button"
              className={linkButtonClassName}
              onClick={() => onEdit(line.id)}
              disabled={isPending}
              aria-label={`Edit ${line.productTitle}`}
            >
              Edit
            </button>
            <button
              type="button"
              className={linkButtonClassName}
              onClick={handleRemove}
              disabled={isPending}
              aria-label={`Remove ${line.productTitle}`}
            >
              {isPending ? "Removing…" : "Remove"}
            </button>
          </div>
        </div>
      </div>
    </li>
  )
}
