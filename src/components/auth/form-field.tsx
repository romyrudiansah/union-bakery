import type { ComponentProps, ReactNode } from "react"

import { fieldLabelClassName, underlineFieldClassName } from "@/components/common/field-styles"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"

type FormFieldProps = ComponentProps<typeof Input> & {
  id: string
  label: string
  error?: string
  hint?: ReactNode
  /** Control rendered inside the field, e.g. a password visibility toggle. */
  endAdornment?: ReactNode
}

export function FormField({
  id,
  label,
  error,
  hint,
  endAdornment,
  className,
  ...inputProps
}: FormFieldProps) {
  const errorId = `${id}-error`
  const hintId = `${id}-hint`
  const describedBy = [error ? errorId : null, hint ? hintId : null].filter(Boolean).join(" ")

  return (
    <div className="flex flex-col gap-1">
      <Label htmlFor={id} className={fieldLabelClassName}>
        {label}
      </Label>
      <div className="relative">
        <Input
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy || undefined}
          className={cn(underlineFieldClassName, endAdornment && "pr-10", className)}
          {...inputProps}
        />
        {endAdornment ? (
          <div className="absolute inset-y-0 right-0 flex items-center">{endAdornment}</div>
        ) : null}
      </div>
      {error ? (
        <p id={errorId} className="text-xs leading-4 text-destructive">
          {error}
        </p>
      ) : null}
      {hint ? (
        <div id={hintId} className="mt-1 text-xs leading-4 text-raisin/80">
          {hint}
        </div>
      ) : null}
    </div>
  )
}
