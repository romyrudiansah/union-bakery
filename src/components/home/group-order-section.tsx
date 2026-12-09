import Image from "next/image"

import { PageHeading } from "@/components/catalog/page-heading"
import { RevealMedia } from "@/components/common/reveal-media"
import { HOME_CONTENT } from "@/lib/home-content"

export function GroupOrderSection() {
  const { id, title, description, cta, image } = HOME_CONTENT.groupOrder

  return (
    <section
      id={id}
      aria-labelledby="group-order-title"
      className="group grid scroll-mt-20 items-center gap-8 px-4 py-12 lg:grid-cols-2 lg:gap-10 lg:px-8 lg:py-16 xl:grid-cols-[minmax(0,1fr)_668px] xl:gap-16 xl:py-20 xl:pr-10 xl:pl-20"
    >
      <div className="reveal-on-scroll flex max-w-[438px] flex-col gap-6">
        <span
          aria-hidden="true"
          className="block h-8 w-[90px] bg-army mask-[url(/brand/union-bakery-logo.svg)] mask-contain mask-left mask-no-repeat"
        />
        <div className="flex flex-col gap-2">
          <PageHeading as="h2" id="group-order-title">
            {title}
          </PageHeading>
          <p className="text-sm leading-5">{description}</p>
        </div>
        <a
          href={cta.href}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-10 w-fit items-center bg-army px-4 text-sm font-bold text-white uppercase transition-[background-color,transform] duration-200 hover:bg-army-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-army motion-safe:active:translate-y-px"
        >
          {cta.label}
          <span className="sr-only"> about group orders on WhatsApp (opens in a new tab)</span>
        </a>
      </div>
      <RevealMedia className="relative aspect-[668/534] w-full">
        <Image
          src={image.src}
          alt={image.alt}
          fill
          sizes="(min-width: 1280px) 668px, (min-width: 1024px) 50vw, 100vw"
          data-reveal-img
          className="object-cover hover-media-zoom group-hover:scale-[1.04] motion-reduce:transition-none"
        />
      </RevealMedia>
    </section>
  )
}
