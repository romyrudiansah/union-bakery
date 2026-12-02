import Link from "next/link"
import { Fragment } from "react"

export type BreadcrumbItem = {
  label: string
  href?: string
}

export function Breadcrumbs({ items }: { items: BreadcrumbItem[] }) {
  return (
    <nav aria-label="Breadcrumb" className="bg-army-dark px-4 py-2.5 text-white lg:px-8 xl:px-10">
      <ol className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] leading-4 font-bold uppercase lg:text-xs">
        {items.map((item, index) => {
          const isLast = index === items.length - 1
          return (
            <Fragment key={`${item.label}-${index}`}>
              <li>
                {item.href && !isLast ? (
                  <Link
                    href={item.href}
                    className="hover:underline focus-visible:outline-2 focus-visible:outline-white"
                  >
                    {item.label}
                  </Link>
                ) : (
                  <span aria-current={isLast ? "page" : undefined}>{item.label}</span>
                )}
              </li>
              {!isLast ? (
                <li aria-hidden="true" className="opacity-80">
                  •
                </li>
              ) : null}
            </Fragment>
          )
        })}
      </ol>
    </nav>
  )
}
