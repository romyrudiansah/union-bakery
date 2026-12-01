"use client"

import { CalendarIcon } from "lucide-react"
import { useRouter } from "next/navigation"
import { useState, useTransition, type FormEvent } from "react"
import { toast } from "sonner"

import { checkoutAction } from "@/actions/checkout"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  addDaysToIsoDate,
  DELIVERY_TIME_SLOTS,
  DELIVERY_WINDOW_DAYS,
  formatDeliveryDate,
  getTodayIsoDate,
} from "@/lib/delivery"
import { formatPrice } from "@/lib/format"
import { deliverySchema, type DeliveryInput } from "@/lib/validation"

type DeliveryFormProps = {
  subtotal: number
  currencyCode: string
  onCompleted: () => void
}

type DeliveryErrors = Partial<Record<keyof DeliveryInput, string>>

const fieldClassName =
  "h-11 w-full border border-input bg-white px-3 text-sm focus-visible:border-army focus-visible:ring-2 focus-visible:ring-army/30"

function isoToLocalDate(isoDate: string): Date {
  const [year, month, day] = isoDate.split("-").map(Number)
  return new Date(year, month - 1, day)
}

function localDateToIso(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${date.getFullYear()}-${month}-${day}`
}

export function DeliveryForm({ subtotal, currencyCode, onCompleted }: DeliveryFormProps) {
  const router = useRouter()
  const [deliveryDate, setDeliveryDate] = useState("")
  const [deliveryTime, setDeliveryTime] = useState("")
  const [phone, setPhone] = useState("")
  const [calendarOpen, setCalendarOpen] = useState(false)
  const [errors, setErrors] = useState<DeliveryErrors>({})
  const [isPending, startTransition] = useTransition()

  const today = getTodayIsoDate()
  const lastDate = addDaysToIsoDate(today, DELIVERY_WINDOW_DAYS)

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const values = { deliveryDate, deliveryTime, phone }
    const parsed = deliverySchema.safeParse(values)
    if (!parsed.success) {
      const nextErrors: DeliveryErrors = {}
      for (const issue of parsed.error.issues) {
        const field = issue.path[0] as keyof DeliveryInput | undefined
        if (field && !nextErrors[field]) nextErrors[field] = issue.message
      }
      setErrors(nextErrors)
      return
    }
    setErrors({})

    startTransition(async () => {
      const result = await checkoutAction(values)
      if (!result.ok) {
        toast.error(result.error)
        return
      }
      if (result.data.status === "requires-auth") {
        toast.info("Please log in to complete your order. We'll check out right after.")
        onCompleted()
        router.push("/login?next=checkout")
        return
      }
      toast.success("Thank you! Your order has been placed.", { description: result.data.message })
      onCompleted()
    })
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-1 flex-col">
      <div className="flex flex-1 flex-col gap-6 overflow-y-auto px-6 py-6">
        <div className="flex flex-col gap-2">
          <Label htmlFor="delivery-date" className="text-xs font-semibold uppercase">
            Delivery date
          </Label>
          <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
            <PopoverTrigger asChild>
              <button
                id="delivery-date"
                type="button"
                data-invalid={errors.deliveryDate ? true : undefined}
                aria-describedby={errors.deliveryDate ? "delivery-date-error" : undefined}
                className={`${fieldClassName} flex items-center justify-between text-left data-invalid:border-destructive`}
              >
                <span className={deliveryDate ? "" : "text-muted-foreground"}>
                  {deliveryDate ? formatDeliveryDate(deliveryDate) : "Choose a date"}
                </span>
                <CalendarIcon className="size-4" aria-hidden="true" />
              </button>
            </PopoverTrigger>
            <PopoverContent align="start" className="w-auto p-0">
              <Calendar
                mode="single"
                selected={deliveryDate ? isoToLocalDate(deliveryDate) : undefined}
                onSelect={(date) => {
                  if (!date) return
                  setDeliveryDate(localDateToIso(date))
                  setCalendarOpen(false)
                }}
                disabled={[{ before: isoToLocalDate(today) }, { after: isoToLocalDate(lastDate) }]}
                startMonth={isoToLocalDate(today)}
                endMonth={isoToLocalDate(lastDate)}
              />
            </PopoverContent>
          </Popover>
          {errors.deliveryDate ? (
            <p id="delivery-date-error" className="text-xs text-destructive">
              {errors.deliveryDate}
            </p>
          ) : null}
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="delivery-time" className="text-xs font-semibold uppercase">
            Delivery time
          </Label>
          <Select value={deliveryTime} onValueChange={setDeliveryTime}>
            <SelectTrigger
              id="delivery-time"
              aria-invalid={errors.deliveryTime ? true : undefined}
              aria-describedby={errors.deliveryTime ? "delivery-time-error" : undefined}
              className={`${fieldClassName} data-[size=default]:h-11`}
            >
              <SelectValue placeholder="Choose a time slot" />
            </SelectTrigger>
            <SelectContent position="popper">
              {DELIVERY_TIME_SLOTS.map((slot) => (
                <SelectItem key={slot} value={slot}>
                  {slot}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.deliveryTime ? (
            <p id="delivery-time-error" className="text-xs text-destructive">
              {errors.deliveryTime}
            </p>
          ) : null}
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="delivery-phone" className="text-xs font-semibold uppercase">
            Phone number
          </Label>
          <Input
            id="delivery-phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="0812xxxxxxxx"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            aria-invalid={errors.phone ? true : undefined}
            aria-describedby={errors.phone ? "delivery-phone-error" : undefined}
            className={fieldClassName}
          />
          {errors.phone ? (
            <p id="delivery-phone-error" className="text-xs text-destructive">
              {errors.phone}
            </p>
          ) : null}
        </div>

        <p className="text-xs leading-4 text-muted-foreground">
          Please allow up to 2 hours for preparation before dispatch. Delivery fees are confirmed by
          our team after checkout.
        </p>
      </div>

      <div className="flex flex-col gap-3 border-t border-raisin/10 px-6 py-4">
        <div className="flex items-center justify-between text-sm font-semibold uppercase">
          <span>Subtotal</span>
          <span>{formatPrice(subtotal, currencyCode)}</span>
        </div>
        <Button
          type="submit"
          disabled={isPending}
          className="h-11 w-full text-xs font-bold tracking-wide uppercase"
        >
          {isPending ? "Placing order…" : "Checkout"}
        </Button>
      </div>
    </form>
  )
}
