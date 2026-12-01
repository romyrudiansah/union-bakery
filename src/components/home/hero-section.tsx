import Image from "next/image"

import { HOME_CONTENT } from "@/lib/home-content"

export function HeroSection() {
  const { title, image } = HOME_CONTENT.hero

  return (
    <section
      aria-labelledby="hero-title"
      className="relative h-[640px] overflow-hidden lg:h-[780px]"
    >
      <Image src={image.src} alt={image.alt} fill preload sizes="100vw" className="object-cover" />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-linear-to-b from-black/40 via-transparent to-black/60 lg:bg-[radial-gradient(ellipse_42%_30%_at_75%_80%,rgb(0_0_0/0.55),transparent)]"
      />
      <div className="absolute inset-x-4 bottom-10 lg:inset-x-auto lg:right-[186px] lg:bottom-[104px] lg:w-[413px]">
        <h1
          id="hero-title"
          className="text-2xl leading-8 font-bold text-white uppercase drop-shadow-sm lg:text-[32px] lg:leading-10"
        >
          {title}
        </h1>
      </div>
    </section>
  )
}
