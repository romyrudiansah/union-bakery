import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

type StatusMessageProps = {
  title: string
  titleAs?: "p" | "h1" | "h2"
  description?: string
  action?: ReactNode
  role?: "status" | "alert"
  className?: string
}

/** Shared layout for empty and error states. */
export function StatusMessage({
  title,
  titleAs: Title = "p",
  description,
  action,
  role = "status",
  className,
}: StatusMessageProps) {
  return (
    <div
      role={role}
      className={cn(
        "flex flex-col items-center gap-3 border border-dashed border-input px-6 py-12 text-center",
        className,
      )}
    >
      <Title className="text-base font-semibold text-raisin uppercase">{title}</Title>
      {description ? <p className="max-w-md text-sm text-muted-foreground">{description}</p> : null}
      {action ? <div className="mt-2">{action}</div> : null}
    </div>
  )
}
