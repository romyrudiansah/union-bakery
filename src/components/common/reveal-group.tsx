"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"

import { cn } from "@/lib/utils"

type RevealGroupProps = {
  children: ReactNode
  className?: string
  /** Keep the revealed state after the first entry instead of replaying on every entry. */
  once?: boolean
}

/**
 * Plays staggered fade-ups on `.reveal-item` children while the group is in view.
 * By default it replays on each entry, like the Antikode footer (fade out up, fade in up).
 */
export function RevealGroup({ children, className, once = false }: RevealGroupProps) {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const node = ref.current
    if (!node) return

    // No negative rootMargin: short blocks pinned to the page bottom must still intersect.
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return
        if (entry.isIntersecting) {
          setVisible(true)
          if (once) observer.disconnect()
        } else if (!once) {
          setVisible(false)
        }
      },
      { threshold: 0.1 },
    )

    observer.observe(node)
    return () => observer.disconnect()
  }, [once])

  return (
    <div ref={ref} className={cn("reveal-group", visible && "is-visible", className)}>
      {children}
    </div>
  )
}
