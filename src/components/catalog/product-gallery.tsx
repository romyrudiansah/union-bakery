"use client"

import Image from "next/image"
import { useCallback, useRef, useState, type KeyboardEvent, type TouchEvent } from "react"

import type { ProductImage } from "@/lib/catalog"
import { cn } from "@/lib/utils"

type ProductGalleryProps = {
  images: ProductImage[]
  title: string
}

const SWIPE_THRESHOLD_PX = 40

export function ProductGallery({ images, title }: ProductGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0)
  const touchStartX = useRef<number | null>(null)
  const active = images[activeIndex] ?? images[0]

  const showPrevious = useCallback(() => {
    setActiveIndex((index) => (index <= 0 ? images.length - 1 : index - 1))
  }, [images.length])

  const showNext = useCallback(() => {
    setActiveIndex((index) => (index >= images.length - 1 ? 0 : index + 1))
  }, [images.length])

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (images.length < 2) return
    if (event.key === "ArrowLeft") {
      event.preventDefault()
      showPrevious()
    }
    if (event.key === "ArrowRight") {
      event.preventDefault()
      showNext()
    }
  }

  const handleTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    touchStartX.current = event.changedTouches[0]?.clientX ?? null
  }

  const handleTouchEnd = (event: TouchEvent<HTMLDivElement>) => {
    if (images.length < 2 || touchStartX.current === null) return
    const endX = event.changedTouches[0]?.clientX
    if (endX === undefined) return
    const delta = endX - touchStartX.current
    touchStartX.current = null
    if (Math.abs(delta) < SWIPE_THRESHOLD_PX) return
    if (delta < 0) showNext()
    else showPrevious()
  }

  if (!active) {
    return (
      <div className="flex aspect-square w-full items-center justify-center bg-muted text-xs text-muted-foreground uppercase">
        No image available for {title}
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-3">
      <div
        role="region"
        aria-roledescription="carousel"
        aria-label={`${title} images`}
        tabIndex={images.length > 1 ? 0 : undefined}
        onKeyDown={handleKeyDown}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="relative aspect-square w-full overflow-hidden bg-muted outline-none focus-visible:ring-2 focus-visible:ring-army/40 md:aspect-[4/3] lg:aspect-[4/5] xl:aspect-auto xl:h-[calc(100svh-7.5rem)] xl:min-h-[480px]"
      >
        <Image
          key={active.url}
          src={active.url}
          alt={active.alt}
          fill
          preload
          sizes="(min-width: 1024px) 50vw, 100vw"
          className="object-cover transition-transform duration-700 ease-out hover:scale-[1.03] motion-safe:animate-in motion-safe:duration-500 motion-safe:fade-in motion-reduce:transition-none"
          draggable={false}
        />
        {images.length > 1 ? (
          <p className="sr-only" aria-live="polite">
            Image {activeIndex + 1} of {images.length}
          </p>
        ) : null}
      </div>
      {images.length > 1 ? (
        <ul className="flex gap-2 px-4 lg:px-0" aria-label="Product images">
          {images.map((image, index) => (
            <li key={image.url}>
              <button
                type="button"
                onClick={() => setActiveIndex(index)}
                aria-label={`Show image ${index + 1} of ${images.length}`}
                aria-pressed={index === activeIndex}
                aria-current={index === activeIndex ? "true" : undefined}
                className={cn(
                  "relative block size-16 overflow-hidden border-2 border-transparent transition-colors hover:border-army/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-army",
                  index === activeIndex && "border-army",
                )}
              >
                <Image src={image.url} alt="" fill sizes="64px" className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}
