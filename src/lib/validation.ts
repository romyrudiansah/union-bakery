import { z } from "zod"

export const CAKE_WORDING_MAX = 50
export const GREETING_CARD_MAX = 100
export const QUANTITY_MIN = 1
export const QUANTITY_MAX = 99

const optionalText = (max: number, label: string) =>
  z
    .string()
    .trim()
    .max(max, `${label} must be ${max} characters or fewer`)
    .optional()
    .transform((value) => (value ? value : undefined))

export const addToCartSchema = z.object({
  variantId: z.string().min(1, "Please choose a size"),
  quantity: z
    .number()
    .int()
    .min(QUANTITY_MIN, `Quantity must be at least ${QUANTITY_MIN}`)
    .max(QUANTITY_MAX, `Quantity must be ${QUANTITY_MAX} or fewer`),
  cakeWording: optionalText(CAKE_WORDING_MAX, "Cake wording"),
  greetingCard: optionalText(GREETING_CARD_MAX, "Greeting card message"),
})

export type AddToCartInput = z.input<typeof addToCartSchema>
export type AddToCartData = z.output<typeof addToCartSchema>
