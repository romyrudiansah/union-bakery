"use client"

import { MinusIcon, PlusIcon } from "lucide-react"

import { cn } from "@/lib/utils"

type QuantityStepperProps = {
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
  disabled?: boolean
  label?: string
  className?: string
}

const stepButtonClassName =
  "relative inline-flex size-6 items-center justify-center rounded-full border border-army text-army transition-colors after:absolute after:-inset-2.5 after:content-[''] hover:bg-army hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-army disabled:pointer-events-none disabled:border-raisin/30 disabled:text-raisin/30"

export function QuantityStepper({
  value,
  onChange,
  min = 1,
  max = 99,
  disabled = false,
  label = "Quantity",
  className,
}: QuantityStepperProps) {
  return (
    <div role="group" aria-label={label} className={cn("flex items-center gap-4", className)}>
      <button
        type="button"
        aria-label="Decrease quantity"
        className={stepButtonClassName}
        disabled={disabled || value <= min}
        onClick={() => onChange(Math.max(min, value - 1))}
      >
        <MinusIcon className="size-3.5" aria-hidden="true" />
      </button>
      <output
        key={value}
        aria-live="polite"
        className="inline-block min-w-4 text-center font-display text-base leading-5 motion-safe:animate-tick"
      >
        {value}
      </output>
      <button
        type="button"
        aria-label="Increase quantity"
        className={stepButtonClassName}
        disabled={disabled || value >= max}
        onClick={() => onChange(Math.min(max, value + 1))}
      >
        <PlusIcon className="size-3.5" aria-hidden="true" />
      </button>
    </div>
  )
}
