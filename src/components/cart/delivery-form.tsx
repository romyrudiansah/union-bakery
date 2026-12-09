"use client"

import { CalendarIcon } from "lucide-react"
import { useRouter } from "next/navigation"
import { useState, useTransition, type FormEvent } from "react"
import { toast } from "sonner"

import { checkoutAction } from "@/actions/checkout"
import { DrawerFooter, drawerActionClassName } from "@/components/cart/drawer-footer"
import { fieldLabelClassName, underlineFieldClassName } from "@/components/common/field-styles"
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
import { staggerDelay } from "@/lib/motion"
import { cn } from "@/lib/utils"
import { deliverySchema, type DeliveryInput } from "@/lib/validation"

type DeliveryFormProps = {
  onRequiresAuth: () => void
  onSuccess: (message: string) => void
}

type DeliveryErrors = Partial<Record<keyof DeliveryInput, string>>

const PHONE_HINT_ID = "delivery-phone-hint"

const fieldGroupClassName = "flex flex-col gap-1 motion-safe:animate-rise"

const calendarClassNames = {
  caption_label: "text-sm font-bold select-none",
  today: "bg-brown/20 text-raisin data-[selected=true]:bg-transparent",
  weekday: "flex-1 text-xs font-normal text-muted-foreground select-none",
}

const selectItemClassName =
  "py-2 pl-3 text-sm data-[state=checked]:bg-brown data-[state=checked]:text-white data-[state=checked]:focus:bg-brown data-[state=checked]:focus:text-white data-[state=checked]:focus:**:text-white"

function isoToLocalDate(isoDate: string): Date {
  const [year, month, day] = isoDate.split("-").map(Number)
  return new Date(year, month - 1, day)
}

function localDateToIso(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${date.getFullYear()}-${month}-${day}`
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null
  return (
    <p id={id} className="text-xs leading-4 text-destructive">
      {message}
    </p>
  )
}

export function DeliveryForm({ onRequiresAuth, onSuccess }: DeliveryFormProps) {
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
        onRequiresAuth()
        router.push("/login?next=checkout")
        return
      }
      toast.success("Thank you! Your order has been placed.", { description: result.data.message })
      onSuccess(result.data.message)
    })
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-1 flex-col overflow-hidden">
      <div className="flex flex-col gap-6 overflow-y-auto px-4 pt-2 pb-4 lg:px-5">
        <div className={fieldGroupClassName} style={{ animationDelay: staggerDelay(0) }}>
          <Label htmlFor="delivery-date" className={fieldLabelClassName}>
            Delivery date
          </Label>
          <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
            <PopoverTrigger asChild>
              <button
                id="delivery-date"
                type="button"
                data-invalid={errors.deliveryDate ? true : undefined}
                aria-describedby={errors.deliveryDate ? "delivery-date-error" : undefined}
                className={cn(
                  underlineFieldClassName,
                  "flex items-center justify-between text-left",
                )}
              >
                <span className={deliveryDate ? "" : "text-muted-foreground"}>
                  {deliveryDate ? formatDeliveryDate(deliveryDate) : "Pick a date"}
                </span>
                <CalendarIcon className="size-4 text-raisin" aria-hidden="true" />
              </button>
            </PopoverTrigger>
            <PopoverContent align="start" className="w-auto bg-white p-0">
              <Calendar
                mode="single"
                className="bg-white p-3 [--cell-size:--spacing(9)]"
                classNames={calendarClassNames}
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
          <FieldError id="delivery-date-error" message={errors.deliveryDate} />
        </div>

        <div className={fieldGroupClassName} style={{ animationDelay: staggerDelay(1) }}>
          <Label htmlFor="delivery-time" className={fieldLabelClassName}>
            Delivery time
          </Label>
          <Select value={deliveryTime} onValueChange={setDeliveryTime}>
            <SelectTrigger
              id="delivery-time"
              aria-invalid={errors.deliveryTime ? true : undefined}
              aria-describedby={errors.deliveryTime ? "delivery-time-error" : undefined}
              className={cn(
                underlineFieldClassName,
                "pr-0 pl-0 data-[size=default]:h-11 [&_svg]:text-raisin",
              )}
            >
              <SelectValue placeholder="Choose a time" />
            </SelectTrigger>
            <SelectContent position="popper" className="rounded-none bg-white">
              {DELIVERY_TIME_SLOTS.map((slot) => (
                <SelectItem key={slot} value={slot} className={selectItemClassName}>
                  {slot}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <FieldError id="delivery-time-error" message={errors.deliveryTime} />
        </div>

        <div className={fieldGroupClassName} style={{ animationDelay: staggerDelay(2) }}>
          <Label htmlFor="delivery-phone" className={fieldLabelClassName}>
            Phone number
          </Label>
          <Input
            id="delivery-phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="Input phone number"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            aria-invalid={errors.phone ? true : undefined}
            aria-describedby={
              errors.phone ? `delivery-phone-error ${PHONE_HINT_ID}` : PHONE_HINT_ID
            }
            className={underlineFieldClassName}
          />
          <FieldError id="delivery-phone-error" message={errors.phone} />
          <p id={PHONE_HINT_ID} className="mt-1 text-xs leading-4 text-raisin/80">
            Enter your phone number or your U+Rewards phone number to earn U+ points on this order.
          </p>
        </div>
      </div>

      <DrawerFooter
        className="motion-safe:animate-rise lg:mt-0 lg:pt-0"
        style={{ animationDelay: staggerDelay(3) }}
      >
        <Button type="submit" disabled={isPending} className={drawerActionClassName}>
          {isPending ? "Placing order…" : "Proceed to checkout"}
        </Button>
      </DrawerFooter>
    </form>
  )
}
