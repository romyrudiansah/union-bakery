"use client"

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react"

import { cn } from "@/lib/utils"

type RevealMediaProps = {
  children: ReactNode
  className?: string
  /** Play on mount (hero / above-the-fold) instead of waiting for scroll. */
  eager?: boolean
  style?: CSSProperties
}

/**
 * Clip-path wipe + nested image zoom, matching the Antikode work-page media reveal.
 * Reduced motion is handled in CSS so content stays visible without a JS path.
 */
export function RevealMedia({ children, className, eager = false, style }: RevealMediaProps) {
  const ref = useRef<HTMLDivElement>(null)
  const [revealed, setRevealed] = useState(eager)

  useEffect(() => {
    if (eager) return
    const node = ref.current
    if (!node) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return
        setRevealed(true)
        observer.disconnect()
      },
      // Any visible sliver counts, so cards peeking from the edge of a carousel are not blank.
      { threshold: 0, rootMargin: "0px 0px -8% 0px" },
    )

    observer.observe(node)
    return () => observer.disconnect()
  }, [eager])

  return (
    <div
      ref={ref}
      style={style}
      className={cn(
        "reveal-media relative overflow-hidden",
        eager && "reveal-media--eager",
        revealed && "is-revealed",
        className,
      )}
    >
      {/* Entrance zoom lives here so image hover can transition transform on its own. */}
      <div className="reveal-media__zoom relative size-full">{children}</div>
    </div>
  )
}
