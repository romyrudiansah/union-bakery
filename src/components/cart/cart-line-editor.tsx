"use client"

import { useState, useTransition, type FormEvent } from "react"
import { toast } from "sonner"

import { updateCartLineAction } from "@/actions/cart"
import { DrawerFooter, drawerActionClassName } from "@/components/cart/drawer-footer"
import { OptionalMessageField } from "@/components/catalog/optional-message-field"
import { Price } from "@/components/catalog/price"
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
    <form onSubmit={handleSubmit} className="flex flex-1 flex-col overflow-hidden">
      <div className="flex flex-col overflow-y-auto px-4 lg:px-5">
        {line.sizeLabel ? (
          <p className="pb-4 text-xs leading-4 text-muted-foreground">Size: {line.sizeLabel}</p>
        ) : null}
        <div className="border-t border-raisin/30 py-4">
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
        <div className="border-t border-dashed border-raisin/30 py-4">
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
        <div className="flex items-center justify-between gap-4 border-t border-raisin/30 py-4">
          <QuantityStepper
            value={quantity}
            onChange={setQuantity}
            min={QUANTITY_MIN}
            max={QUANTITY_MAX}
            disabled={isPending}
            label={`Quantity for ${line.productTitle}`}
          />
          <Price
            amount={line.unitPrice * quantity}
            currencyCode={line.currencyCode}
            className="text-xl leading-6"
          />
        </div>
      </div>
      <DrawerFooter className="lg:mt-0 lg:pt-0">
        <Button type="submit" disabled={isPending} className={drawerActionClassName}>
          {isPending ? "Updating…" : "Update"}
        </Button>
      </DrawerFooter>
    </form>
  )
}
