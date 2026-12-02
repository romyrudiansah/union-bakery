"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useEffect, type ComponentProps, type MouseEvent } from "react"

let pendingHash: string | null = null

function scrollBehavior(): ScrollBehavior {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"
}

function scrollToHash(id: string) {
  const target = document.getElementById(id)
  if (!target) return false
  target.scrollIntoView({ behavior: scrollBehavior(), block: "start" })
  return true
}

function hashFromHref(href: ComponentProps<typeof Link>["href"], pathname: string) {
  if (typeof href !== "string" || !href.includes("#")) return null

  const url = new URL(href, window.location.href)
  if (url.origin !== window.location.origin || url.hash.length < 2) return null

  return {
    id: decodeURIComponent(url.hash.slice(1)),
    samePage: url.pathname === pathname,
    nextHref: `${url.pathname}${url.search}${url.hash}`,
  }
}

/** In-page links that scroll to a section instead of jumping. */
export function SectionLink({ href, onClick, ...props }: ComponentProps<typeof Link>) {
  const pathname = usePathname()
  const router = useRouter()

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event)
    if (event.defaultPrevented) return

    const target = hashFromHref(href, pathname)
    if (!target) return

    if (target.samePage) {
      if (!document.getElementById(target.id)) return
      event.preventDefault()
      scrollToHash(target.id)
      window.history.pushState(null, "", target.nextHref)
      return
    }

    event.preventDefault()
    pendingHash = target.id
    router.push(target.nextHref, { scroll: false })
  }

  return <Link href={href} onClick={handleClick} {...props} />
}

/** Finishes a cross-page section link once the destination route is on screen. */
export function SmoothHashScroll() {
  const pathname = usePathname()

  useEffect(() => {
    const id = pendingHash
    if (!id) return
    pendingHash = null

    let frames = 0
    const tryScroll = () => {
      if (scrollToHash(id) || frames >= 30) return
      frames += 1
      requestAnimationFrame(tryScroll)
    }
    requestAnimationFrame(tryScroll)
  }, [pathname])

  return null
}
