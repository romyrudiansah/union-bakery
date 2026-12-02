import type { Metadata } from "next"
import Link from "next/link"
import { Suspense } from "react"

import { AuthCard } from "@/components/auth/auth-card"
import { PendingCheckoutNotice, RedirectIfAuthenticated } from "@/components/auth/auth-notices"
import { RegisterForm } from "@/components/auth/register-form"

export const metadata: Metadata = {
  title: "Register",
  description: "Create a Union Bakery account.",
}

const inlineLinkClassName =
  "font-semibold text-army underline underline-offset-4 hover:text-army-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-army"

export default function RegisterPage() {
  return (
    <div className="mx-auto flex w-full max-w-[630px] flex-col gap-4 px-4 pt-2 pb-12 lg:gap-8 lg:pt-6 lg:pb-20">
      <Suspense fallback={null}>
        <RedirectIfAuthenticated />
        <PendingCheckoutNotice />
      </Suspense>
      <AuthCard
        id="register-title"
        title="New customers"
        description="Create an account for seamless checkout experience & access to your order history"
      >
        <RegisterForm />
        <div className="flex flex-col gap-2 text-center text-xs leading-4 text-raisin">
          <p>
            By signing up, you agree to our <strong>Terms of Service</strong> and{" "}
            <strong>Privacy Policy</strong>
          </p>
          <p>
            Already have an account?{" "}
            <Link href="/login" className={inlineLinkClassName}>
              Log in
            </Link>
          </p>
        </div>
      </AuthCard>
    </div>
  )
}
