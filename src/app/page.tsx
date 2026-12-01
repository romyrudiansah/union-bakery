import Link from "next/link"

export default function HomePage() {
  return (
    <section className="flex min-h-[70vh] flex-col justify-end bg-army px-4 pt-32 pb-16 text-white lg:px-10">
      <h1 className="max-w-xl text-2xl leading-tight font-bold uppercase lg:text-4xl">
        Handcrafted delights for every occasion. Made fresh daily.
      </h1>
      <Link
        href="/shop"
        className="mt-6 inline-flex h-10 w-fit items-center bg-white px-6 text-xs font-bold tracking-wide text-army uppercase hover:bg-white/90"
      >
        Shop now
      </Link>
    </section>
  )
}
