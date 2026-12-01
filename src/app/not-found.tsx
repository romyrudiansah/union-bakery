import Link from "next/link"

import { StatusMessage } from "@/components/common/status-message"

export default function NotFound() {
  return (
    <div className="px-4 py-16 lg:px-10">
      <StatusMessage
        title="Page not found"
        description="The page you are looking for doesn't exist or is no longer available."
        action={
          <Link
            href="/shop"
            className="inline-flex h-10 items-center bg-army px-6 text-xs font-bold tracking-wide text-white uppercase hover:bg-army/90"
          >
            Browse our cakes
          </Link>
        }
      />
    </div>
  )
}
