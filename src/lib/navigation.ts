export type NavLink = {
  label: string
  href: string
  external?: boolean
}

/** The brief has no FAQ content, so the FAQ link jumps to the footer contact details. */
export const FOOTER_CONTACT_ID = "get-in-touch"

export const PRIMARY_NAV: readonly NavLink[] = [
  { label: "Shop", href: "/shop" },
  { label: "Group Order", href: "/#group-order" },
  { label: "FAQ", href: `#${FOOTER_CONTACT_ID}` },
]

/** Routes rendered with the logo-only header from the Login/Register frames. */
export const AUTH_ROUTES: readonly string[] = ["/login", "/register"]

export const FOOTER_NAV = {
  brand: PRIMARY_NAV,
  contact: [
    { prefix: "WA.", label: "(+62)882 1157 3980", href: "https://wa.me/6288211573980" },
    { prefix: "E.", label: "bakery@unionjkt.com", href: "mailto:bakery@unionjkt.com" },
  ],
  social: [
    { label: "@unionjkt", href: "https://www.instagram.com/unionjkt", external: true },
    { label: "@union.sby", href: "https://www.instagram.com/union.sby", external: true },
    { label: "WhatsApp", href: "https://wa.me/6288211573980", external: true },
  ],
  legal: [
    { label: "Terms of Service", href: "/#terms" },
    { label: "Privacy Policy", href: "/#privacy" },
  ],
} as const satisfies Record<string, readonly (NavLink & { prefix?: string })[]>
