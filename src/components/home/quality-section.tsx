import Image from "next/image"

import { RevealMedia } from "@/components/common/reveal-media"
import { HOME_CONTENT } from "@/lib/home-content"

export function QualitySection() {
  const { title, description, image } = HOME_CONTENT.quality

  return (
    <section
      aria-labelledby="quality-title"
      className="relative h-[480px] overflow-hidden lg:h-[560px] xl:h-[660px]"
    >
      <RevealMedia className="absolute inset-0">
        <Image
          src={image.src}
          alt={image.alt}
          fill
          sizes="100vw"
          data-reveal-img
          className="object-cover"
        />
      </RevealMedia>
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-linear-to-t from-black/75 via-black/20 to-transparent"
      />
      <div className="reveal-on-scroll absolute inset-x-4 bottom-10 flex max-w-[628px] flex-col gap-2 text-white lg:inset-x-8 lg:bottom-12 xl:inset-x-10">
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
