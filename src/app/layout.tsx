import type { Metadata, Viewport } from "next"
import { EB_Garamond, Montserrat, Rozha_One } from "next/font/google"

import { Suspense } from "react"

import { CartButton } from "@/components/cart/cart-button"
import { CartDrawerProvider } from "@/components/cart/cart-drawer-provider"
import { CartButtonSlot, CartDrawerSlot } from "@/components/cart/cart-slots"
import { AccountLink } from "@/components/layout/header-actions"
import { SmoothHashScroll } from "@/components/layout/section-link"
import { SiteFooter } from "@/components/layout/site-footer"
import { SiteHeader } from "@/components/layout/site-header"
import { Toaster } from "@/components/ui/sonner"

import "./globals.css"

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  display: "swap",
})

const ebGaramond = EB_Garamond({
  variable: "--font-eb-garamond",
  subsets: ["latin"],
  style: ["italic"],
  display: "swap",
})

const rozhaOne = Rozha_One({
  variable: "--font-rozha-one",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
})

export const metadata: Metadata = {
  title: {
    default: "Union Bakery — Handcrafted Signature Cakes",
    template: "%s | Union Bakery",
  },
  description:
    "Handcrafted delights for every occasion, made fresh daily. Order Union Bakery signature cakes online for delivery.",
}

export const viewport: Viewport = {
  themeColor: "#3f4b1f",
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${montserrat.variable} ${ebGaramond.variable} ${rozhaOne.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <a
          href="#main-content"
          className="sr-only z-50 bg-white px-4 py-2 text-sm font-semibold text-raisin focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
        >
          Skip to content
        </a>
        <SmoothHashScroll />
        <CartDrawerProvider>
          <SiteHeader
            cartSlot={
              <Suspense fallback={<CartButton count={0} />}>
                <CartButtonSlot />
              </Suspense>
            }
            accountSlot={<AccountLink />}
          />
          <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
            {children}
          </main>
          <SiteFooter />
          <Suspense fallback={null}>
            <CartDrawerSlot />
          </Suspense>
        </CartDrawerProvider>
        <Toaster position="top-center" richColors closeButton />
      </body>
    </html>
  )
}
