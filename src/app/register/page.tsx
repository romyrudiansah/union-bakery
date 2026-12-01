import type { Metadata } from "next"
import Link from "next/link"
import { Suspense } from "react"

import { PendingCheckoutNotice, RedirectIfAuthenticated } from "@/components/auth/auth-notices"
import { RegisterForm } from "@/components/auth/register-form"
import { PageHeading } from "@/components/catalog/page-heading"

export const metadata: Metadata = {
  title: "Register",
  description: "Create a Union Bakery account.",
}

export default function RegisterPage() {
  return (
    <div className="mx-auto max-w-xl px-4 py-10 lg:py-15">
      <Suspense fallback={null}>
        <RedirectIfAuthenticated />
        <PendingCheckoutNotice />
      </Suspense>
      <div className="mb-6 flex flex-col gap-2">
        <PageHeading className="text-xl lg:text-2xl">Create an account</PageHeading>
        <p className="text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-army underline underline-offset-4">
            Log in
          </Link>
        </p>
      </div>
      <RegisterForm />
    </div>
  )
}
