import { z } from "zod"

import { DELIVERY_TIME_SLOTS, isDeliveryDateAllowed } from "@/lib/delivery"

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

export const updateCartLineSchema = z.object({
  lineId: z.string().min(1),
  quantity: addToCartSchema.shape.quantity,
  cakeWording: optionalText(CAKE_WORDING_MAX, "Cake wording"),
  greetingCard: optionalText(GREETING_CARD_MAX, "Greeting card message"),
})

export type UpdateCartLineInput = z.input<typeof updateCartLineSchema>

export const removeCartLineSchema = z.object({ lineId: z.string().min(1) })

/** Indonesian mobile numbers: 08xx / +628xx / 628xx, 10–15 digits in total. */
const PHONE_PATTERN = /^(\+62|62|0)8\d{7,12}$/

export const deliverySchema = z.object({
  deliveryDate: z
    .string()
    .min(1, "Please choose a delivery date")
    .refine(isDeliveryDateAllowed, "Please choose a date from today onwards"),
  deliveryTime: z.enum(DELIVERY_TIME_SLOTS, { error: "Please choose a delivery time" }),
  phone: z
    .string()
    .trim()
    .transform((value) => value.replace(/[\s-]/g, ""))
    .pipe(
      z.string().regex(PHONE_PATTERN, "Enter a valid Indonesian mobile number, e.g. 0812xxxxxxx"),
    ),
})

export type DeliveryData = z.output<typeof deliverySchema>
export type DeliveryInput = Record<keyof DeliveryData, string>

const email = z.email("Enter a valid email address").trim().toLowerCase()

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Please enter your password"),
})

export type LoginFormValues = z.input<typeof loginSchema>

export const PASSWORD_MIN = 5
export const PASSWORD_MAX = 40

export const registerSchema = z.object({
  firstName: z.string().trim().min(1, "Please enter your first name").max(50),
  lastName: z.string().trim().min(1, "Please enter your last name").max(50),
  email,
  password: z
    .string()
    .min(PASSWORD_MIN, `Password must be at least ${PASSWORD_MIN} characters`)
    .max(PASSWORD_MAX, `Password must be ${PASSWORD_MAX} characters or fewer`),
})

export type RegisterFormValues = z.input<typeof registerSchema>
