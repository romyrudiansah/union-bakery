import type { Metadata } from "next"
import Link from "next/link"
import { Suspense } from "react"

import { AuthCard } from "@/components/auth/auth-card"
import { PendingCheckoutNotice, RedirectIfAuthenticated } from "@/components/auth/auth-notices"
import { LoginForm } from "@/components/auth/login-form"
import { Button } from "@/components/ui/button"

export const metadata: Metadata = {
  title: "Login",
  description: "Log in to your Union Bakery account.",
}

export default function LoginPage() {
  return (
    <div className="mx-auto flex w-full max-w-[630px] flex-col gap-4 px-4 pt-2 pb-12 lg:gap-8 lg:pt-6 lg:pb-20">
      <Suspense fallback={null}>
        <RedirectIfAuthenticated />
        <PendingCheckoutNotice />
      </Suspense>
      <AuthCard
        id="returning-title"
        title="Returning customers"
        description="If you already have an account, please log in to continue"
      >
        <LoginForm />
      </AuthCard>
      <AuthCard
        id="new-title"
        headingLevel="h2"
        title="New customers"
        description="Create an account for seamless checkout experience & access to your order history"
      >
        <Button asChild className="h-12 w-full text-sm font-bold uppercase">
          <Link href="/register">Register</Link>
        </Button>
      </AuthCard>
    </div>
  )
}
