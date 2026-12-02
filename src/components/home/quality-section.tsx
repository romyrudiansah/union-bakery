import Image from "next/image"

import { HOME_CONTENT } from "@/lib/home-content"

export function QualitySection() {
  const { title, description, image } = HOME_CONTENT.quality

  return (
    <section
      aria-labelledby="quality-title"
      className="reveal-on-scroll relative h-[480px] overflow-hidden lg:h-[560px] xl:h-[660px]"
    >
      <Image
        src={image.src}
        alt={image.alt}
        fill
        sizes="100vw"
        className="object-cover motion-safe:animate-kenburns"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-linear-to-t from-black/75 via-black/20 to-transparent"
      />
      <div className="absolute inset-x-4 bottom-10 flex max-w-[628px] flex-col gap-2 text-white lg:inset-x-8 lg:bottom-12 xl:inset-x-10">
        <h2
          id="quality-title"
          className="text-2xl leading-8 font-bold uppercase lg:text-[28px] lg:leading-8"
        >
          {title}
        </h2>
        <p className="text-sm leading-5">{description}</p>
      </div>
    </section>
  )
}
