"use client"

import { useEffect } from "react"

import { StatusMessage } from "@/components/common/status-message"
import { Button } from "@/components/ui/button"

type RouteErrorProps = {
  error: unknown
  retry: () => void
  title?: string
  description?: string
}

export function RouteError({
  error,
  retry,
  title = "Something went wrong",
  description = "We couldn't load this page. Please check your connection and try again.",
}: RouteErrorProps) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="px-4 py-16 lg:px-10">
      <StatusMessage
        role="alert"
        title={title}
        description={description}
        action={
          <Button onClick={retry} className="h-10 px-6 text-xs font-bold tracking-wide uppercase">
            Try again
          </Button>
        }
      />
    </div>
  )
}
