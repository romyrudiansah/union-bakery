import type { Metadata } from "next"
import Link from "next/link"
import { redirect } from "next/navigation"
import { Suspense } from "react"

import { LogoutButton } from "@/components/auth/logout-button"
import { PageHeading } from "@/components/catalog/page-heading"
import { StatusMessage } from "@/components/common/status-message"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { getCustomer } from "@/lib/api/auth"
import { ApiError, getErrorMessage } from "@/lib/api/errors"
import type { Customer } from "@/lib/api/types"
import { getAuthToken } from "@/lib/session"

export const metadata: Metadata = {
  title: "My account",
}

const accountActionClassName = "h-12 px-8 text-sm font-bold uppercase"

type CustomerResult = { customer: Customer } | { error: string }

async function loadCustomer(token: string): Promise<CustomerResult> {
  try {
    return { customer: await getCustomer(token) }
  } catch (error) {
    if (error instanceof ApiError && error.isUnauthenticated) redirect("/login")
    return { error: getErrorMessage(error) }
  }
}

async function AccountDetails() {
  const token = await getAuthToken()
  if (!token) redirect("/login")

  const result = await loadCustomer(token)
  if ("error" in result) {
    return (
      <StatusMessage
        role="alert"
        title="We couldn't load your account"
        description={result.error}
      />
    )
  }

  const { customer } = result
  return (
    <div className="flex flex-col gap-8">
      <dl className="grid gap-4 bg-white p-4 text-sm sm:grid-cols-2 sm:p-6 lg:p-8">
        <div>
          <dt className="text-xs font-semibold text-muted-foreground uppercase">Name</dt>
          <dd className="mt-1 font-semibold">{customer.displayName}</dd>
        </div>
        <div>
          <dt className="text-xs font-semibold text-muted-foreground uppercase">Email</dt>
          <dd className="mt-1 font-semibold break-all">{customer.email}</dd>
        </div>
      </dl>
      <div className="flex flex-wrap gap-3">
        <Button asChild className={accountActionClassName}>
          <Link href="/shop">Continue shopping</Link>
        </Button>
        <LogoutButton />
      </div>
    </div>
  )
}

function AccountSkeleton() {
  return (
    <div role="status" aria-label="Loading account" className="flex flex-col gap-8">
      <Skeleton className="h-24 w-full" />
      <Skeleton className="h-11 w-64" />
    </div>
  )
}

export default function AccountPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 lg:py-15">
      <PageHeading className="mb-6 text-xl lg:text-2xl">My account</PageHeading>
      <Suspense fallback={<AccountSkeleton />}>
        <AccountDetails />
      </Suspense>
    </div>
  )
}
