import type { Metadata } from "next"
import Link from "next/link"
import { Suspense } from "react"

import { PendingCheckoutNotice, RedirectIfAuthenticated } from "@/components/auth/auth-notices"
import { LoginForm } from "@/components/auth/login-form"
import { PageHeading } from "@/components/catalog/page-heading"

export const metadata: Metadata = {
  title: "Login",
  description: "Log in to your Union Bakery account.",
}

export default function LoginPage() {
  return (
    <div className="px-4 py-10 lg:px-10 lg:py-15">
      <Suspense fallback={null}>
        <RedirectIfAuthenticated />
        <PendingCheckoutNotice />
      </Suspense>
      <div className="grid gap-12 lg:grid-cols-2 lg:gap-24">
        <section aria-labelledby="returning-title" className="flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <PageHeading id="returning-title" className="text-xl lg:text-2xl">
              Returning customers
            </PageHeading>
            <p className="text-sm text-muted-foreground">
              Log in with the email and password you used to register.
            </p>
          </div>
          <LoginForm />
        </section>
        <section aria-labelledby="new-title" className="flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <PageHeading as="h2" id="new-title" className="text-xl lg:text-2xl">
              New customers
            </PageHeading>
            <p className="text-sm text-muted-foreground">
              Create an account to check out faster and keep track of your orders.
            </p>
          </div>
          <Link
            href="/register"
            className="inline-flex h-11 w-full items-center justify-center bg-army text-xs font-bold tracking-wide text-white uppercase hover:bg-army/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-army"
          >
            Register
          </Link>
        </section>
      </div>
    </div>
  )
}
