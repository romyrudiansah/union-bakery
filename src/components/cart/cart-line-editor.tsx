"use client"

import { useState, useTransition, type FormEvent } from "react"
import { toast } from "sonner"

import { updateCartLineAction } from "@/actions/cart"
import { OptionalMessageField } from "@/components/catalog/optional-message-field"
import { QuantityStepper } from "@/components/catalog/quantity-stepper"
import { Button } from "@/components/ui/button"
import type { CartLineView } from "@/lib/cart"
import { CAKE_WORDING_MAX, GREETING_CARD_MAX, QUANTITY_MAX, QUANTITY_MIN } from "@/lib/validation"

type CartLineEditorProps = {
  line: CartLineView
  onDone: () => void
}

export function CartLineEditor({ line, onDone }: CartLineEditorProps) {
  const [quantity, setQuantity] = useState(line.quantity)
  const [wordingEnabled, setWordingEnabled] = useState(Boolean(line.cakeWording))
  const [cakeWording, setCakeWording] = useState(line.cakeWording ?? "")
  const [greetingEnabled, setGreetingEnabled] = useState(Boolean(line.greetingCard))
  const [greetingCard, setGreetingCard] = useState(line.greetingCard ?? "")
  const [isPending, startTransition] = useTransition()

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    startTransition(async () => {
      const result = await updateCartLineAction({
        lineId: line.id,
        quantity,
        cakeWording: wordingEnabled ? cakeWording : undefined,
        greetingCard: greetingEnabled ? greetingCard : undefined,
      })
      if (result.ok) {
        toast.success("Cart updated.")
        onDone()
      } else {
        toast.error(result.error)
      }
    })
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-1 flex-col">
      <div className="flex flex-1 flex-col gap-6 overflow-y-auto px-6 py-6">
        <div>
          <p className="text-base leading-6 font-bold uppercase">{line.productTitle}</p>
          {line.sizeLabel ? (
            <p className="text-xs text-muted-foreground">Size: {line.sizeLabel}</p>
          ) : null}
        </div>
        <div className="border-b border-dashed border-raisin/30 pb-6">
          <OptionalMessageField
            label="Add cake wording"
            maxLength={CAKE_WORDING_MAX}
            enabled={wordingEnabled}
            onEnabledChange={setWordingEnabled}
            value={cakeWording}
            onValueChange={setCakeWording}
            placeholder="e.g. Happy Birthday, Sarah!"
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
          />
        </div>
        <div className="flex flex-col gap-2">
          <span className="text-[10px] leading-3 font-medium tracking-wide text-muted-foreground uppercase">
            Quantity
          </span>
          <QuantityStepper
            value={quantity}
            onChange={setQuantity}
            min={QUANTITY_MIN}
            max={QUANTITY_MAX}
            disabled={isPending}
          />
        </div>
      </div>
      <div className="border-t border-raisin/10 px-6 py-4">
        <Button
          type="submit"
          disabled={isPending}
          className="h-11 w-full text-xs font-bold tracking-wide uppercase"
        >
          {isPending ? "Updating…" : "Update"}
        </Button>
      </div>
    </form>
  )
}
