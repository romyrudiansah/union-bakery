import Image from "next/image"
import Link from "next/link"

import { RevealMedia } from "@/components/common/reveal-media"
import { SectionLink } from "@/components/layout/section-link"
import { HOME_CONTENT } from "@/lib/home-content"

export function HeroSection() {
  const { title, cta, secondaryCta, image } = HOME_CONTENT.hero

  return (
    <section
      aria-labelledby="hero-title"
      className="relative h-[640px] overflow-hidden lg:h-[680px] xl:h-[780px]"
    >
      <RevealMedia eager className="absolute inset-0">
        <Image
          src={image.src}
          alt={image.alt}
          fill
          preload
          sizes="100vw"
          data-reveal-img
          className="object-cover"
        />
      </RevealMedia>
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-linear-to-b from-black/40 via-transparent to-black/60 xl:bg-[radial-gradient(ellipse_42%_30%_at_75%_80%,rgb(0_0_0/0.55),transparent)]"
      />
      <div className="absolute inset-x-4 bottom-10 lg:inset-x-auto lg:right-10 lg:bottom-16 lg:max-w-[360px] xl:right-[186px] xl:bottom-[104px] xl:w-[413px] xl:max-w-none">
        <h1
          id="hero-title"
          className="text-2xl leading-8 font-bold text-white uppercase drop-shadow-sm motion-safe:animate-rise motion-safe:[animation-delay:200ms] lg:text-[28px] lg:leading-9 xl:text-[32px] xl:leading-10"
        >
          {title}
        </h1>
        <div className="mt-5 flex flex-wrap items-center gap-4 motion-safe:animate-rise motion-safe:[animation-delay:300ms]">
          <Link
            href={cta.href}
            className="inline-flex h-11 items-center justify-center bg-army px-6 text-xs font-bold tracking-wide text-white uppercase transition-[background-color,transform] duration-200 hover:bg-army-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white motion-safe:active:translate-y-px"
          >
            {cta.label}
          </Link>
          <SectionLink
            href={secondaryCta.href}
            className="nav-underline text-xs font-bold tracking-wide text-white uppercase focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            {secondaryCta.label}
          </SectionLink>
        </div>
      </div>
    </section>
  )
}
