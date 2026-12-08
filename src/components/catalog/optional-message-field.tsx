"use client"

import { CheckIcon } from "lucide-react"
import { useId, type ChangeEvent } from "react"

import { cn } from "@/lib/utils"

type OptionalMessageFieldProps = {
  label: string
  maxLength: number
  enabled: boolean
  onEnabledChange: (enabled: boolean) => void
  value: string
  onValueChange: (value: string) => void
  placeholder: string
  multiline?: boolean
  error?: string
}

const fieldClassName =
  "w-full border border-input bg-white px-3 py-2 text-sm leading-5 placeholder:text-muted-foreground focus-visible:border-army focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-army/30 aria-invalid:border-destructive"

/** A checkbox that reveals a length-limited text field (cake wording / greeting card). */
export function OptionalMessageField({
  label,
  maxLength,
  enabled,
  onEnabledChange,
  value,
  onValueChange,
  placeholder,
  multiline = false,
  error,
}: OptionalMessageFieldProps) {
  const id = useId()
  const checkboxId = `${id}-toggle`
  const fieldId = `${id}-field`
  const hintId = `${id}-hint`
  const errorId = `${id}-error`
  const nearLimit = value.length / maxLength >= 0.9

  const handleChange = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    onValueChange(event.target.value)

  const sharedProps = {
    id: fieldId,
    value,
    maxLength,
    placeholder,
    onChange: handleChange,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? `${hintId} ${errorId}` : hintId,
    className: fieldClassName,
    tabIndex: enabled ? undefined : -1,
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-start justify-between gap-4">
        <label htmlFor={checkboxId} className="flex cursor-pointer flex-col gap-1">
          <span className="text-sm leading-5 font-semibold uppercase">{label}</span>
          <span id={hintId} className="text-xs leading-4 text-muted-foreground">
            Optional · max. {maxLength} characters
          </span>
        </label>
        <span className="relative mt-0.5 inline-flex size-5 shrink-0">
          <input
            id={checkboxId}
            type="checkbox"
            checked={enabled}
            onChange={(event) => onEnabledChange(event.target.checked)}
            aria-controls={fieldId}
            aria-expanded={enabled}
            className="peer size-5 cursor-pointer appearance-none border border-raisin bg-white checked:border-army checked:bg-army focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-army"
          />
          <CheckIcon
            aria-hidden="true"
            strokeWidth={3}
            className="pointer-events-none absolute inset-0.5 hidden size-4 text-white peer-checked:block"
          />
        </span>
      </div>

      <div
        className={cn(
          "grid transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none",
          enabled ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
        )}
      >
        <div className="overflow-hidden" inert={!enabled ? true : undefined}>
          <div className="flex flex-col gap-1 pt-0">
            <label htmlFor={fieldId} className="sr-only">
              {label}
            </label>
            {multiline ? (
              <textarea
                rows={3}
                {...sharedProps}
                className={cn(sharedProps.className, "resize-none")}
              />
            ) : (
              <input type="text" {...sharedProps} />
            )}
            <div className="flex justify-between gap-2 text-xs leading-4">
              <span id={errorId} className="text-destructive">
                {error}
              </span>
              <span
                className={cn(
                  "tabular-nums",
                  nearLimit ? "text-brown" : "text-muted-foreground",
                )}
                aria-hidden="true"
              >
                {value.length}/{maxLength}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
