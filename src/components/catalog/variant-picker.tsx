"use client"

import type { ProductVariantOption } from "@/lib/catalog"
import { cn } from "@/lib/utils"

type VariantPickerProps = {
  name: string
  legend: string
  variants: ProductVariantOption[]
  value: string
  onChange: (variantId: string) => void
}

export function VariantPicker({ name, legend, variants, value, onChange }: VariantPickerProps) {
  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="mb-3 text-sm leading-5 font-semibold uppercase">{legend}</legend>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:gap-3">
        {variants.map((variant) => {
          const inputId = `${name}-${variant.id}`
          return (
            <div key={variant.id} className="relative">
              <input
                type="radio"
                id={inputId}
                name={name}
                value={variant.id}
                checked={value === variant.id}
                onChange={() => onChange(variant.id)}
                className="peer sr-only"
                aria-describedby={variant.available ? undefined : `${inputId}-status`}
              />
              <label
                htmlFor={inputId}
                className={cn(
                  "flex h-16 cursor-pointer flex-col items-center justify-center border border-dashed border-raisin/40 bg-white/40 text-center transition-[border-color,background-color,box-shadow,transform] duration-200 lg:h-[72px]",
                  "motion-safe:active:scale-[0.98]",
                  "peer-checked:border-solid peer-checked:border-army peer-checked:bg-white peer-checked:ring-1 peer-checked:ring-army peer-checked:motion-safe:animate-soft-pop",
                  "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-army",
                  "hover:border-army",
                  !variant.available && "opacity-60",
                )}
              >
                <span
                  className={cn(
                    "font-display text-lg leading-6 text-brown uppercase lg:text-2xl lg:leading-7",
                    !variant.available && "line-through",
                  )}
                >
                  {variant.label}
                </span>
                {variant.unit ? (
                  <span className="text-[10px] leading-3 lg:text-xs lg:leading-4">
                    {variant.unit}
                  </span>
                ) : null}
              </label>
              {!variant.available ? (
                <span
                  id={`${inputId}-status`}
                  className="mt-1 block text-center text-[10px] leading-3 font-semibold text-destructive uppercase"
                >
                  Sold out
                </span>
              ) : null}
            </div>
          )
        })}
      </div>
    </fieldset>
  )
}
