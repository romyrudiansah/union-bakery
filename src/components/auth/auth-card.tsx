import type { ReactNode } from "react"

import { PageHeading } from "@/components/catalog/page-heading"

export const authSubmitClassName = "mt-4 h-12 w-full text-sm font-bold uppercase"

type AuthCardProps = {
  id: string
  title: string
  description: string
  headingLevel?: "h1" | "h2"
  children: ReactNode
}

export function AuthCard({ id, title, description, headingLevel = "h1", children }: AuthCardProps) {
  return (
    <section aria-labelledby={id} className="flex flex-col gap-6 bg-white p-4 sm:p-6 lg:p-8">
      <div className="flex flex-col gap-1">
        <PageHeading
          as={headingLevel}
          id={id}
          className="text-xl leading-7 lg:text-2xl lg:leading-8"
        >
          {title}
        </PageHeading>
        <p className="max-w-md text-sm leading-5 text-raisin/80">{description}</p>
      </div>
      {children}
    </section>
  )
}
