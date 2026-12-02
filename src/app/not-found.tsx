import Link from "next/link"

import { StatusMessage } from "@/components/common/status-message"
import { Button } from "@/components/ui/button"

export default function NotFound() {
  return (
    <div className="px-4 py-16 lg:px-10 lg:py-24">
      <StatusMessage
        title="Page not found"
        titleAs="h1"
        description="The page you are looking for doesn't exist or is no longer available."
        action={
          <Button asChild className="h-12 px-8 text-sm font-bold uppercase">
            <Link href="/shop">Browse our cakes</Link>
          </Button>
        }
      />
    </div>
  )
}
