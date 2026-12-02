import type { ReactNode } from "react"

import { SectionLink } from "@/components/layout/section-link"
import { FOOTER_CONTACT_ID, FOOTER_NAV, type NavLink } from "@/lib/navigation"

type FooterColumnProps = {
  title: string
  id?: string
  children: ReactNode
}

function FooterColumn({ title, id, children }: FooterColumnProps) {
  return (
    <div id={id} className="flex scroll-mt-20 flex-col gap-4">
      <h2 className="text-xs leading-4 font-medium text-white/70 uppercase">{title}</h2>
      {children}
    </div>
  )
}

function FooterLinks({ links }: { links: readonly NavLink[] }) {
  return (
    <ul className="flex flex-col gap-2">
      {links.map((link) => (
        <li key={link.href + link.label}>
          <FooterLink link={link} />
        </li>
      ))}
    </ul>
  )
}

function FooterLink({ link }: { link: NavLink }) {
  const className =
    "nav-underline text-sm leading-5 font-bold uppercase focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"

  if (link.external) {
    return (
      <a href={link.href} target="_blank" rel="noopener noreferrer" className={className}>
        {link.label}
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    )
  }

  if (link.href.startsWith("http") || link.href.startsWith("mailto:")) {
    return (
      <a href={link.href} className={className}>
        {link.label}
      </a>
    )
  }

  return (
    <SectionLink href={link.href} className={className}>
      {link.label}
    </SectionLink>
  )
}

export function SiteFooter() {
  return (
    <footer className="bg-raisin text-white">
      <div className="grid grid-cols-1 gap-8 px-4 py-10 sm:grid-cols-2 lg:gap-8 lg:px-8 lg:py-12 xl:grid-cols-4 xl:gap-6 xl:px-10 xl:py-15">
        <FooterColumn title="Union Bakery">
          <FooterLinks links={FOOTER_NAV.brand} />
        </FooterColumn>

        <FooterColumn title="Get in touch" id={FOOTER_CONTACT_ID}>
          <ul className="flex flex-col gap-2">
            {FOOTER_NAV.contact.map((item) => (
              <li key={item.href} className="flex items-baseline gap-1">
                <span className="text-xs leading-4">{item.prefix}</span>
                <FooterLink link={item} />
              </li>
            ))}
          </ul>
        </FooterColumn>

        <FooterColumn title="Connect with us">
          <FooterLinks links={FOOTER_NAV.social} />
        </FooterColumn>

        <FooterColumn title="Links">
          <FooterLinks links={FOOTER_NAV.legal} />
        </FooterColumn>
      </div>

      <div className="flex flex-col gap-1 border-t border-white/20 px-4 py-4 text-xs leading-4 font-medium text-white/70 sm:flex-row sm:gap-4 lg:px-8 xl:px-10">
        <p>© 2024 The Union Group. All rights reserved.</p>
        <p>Site by Antikode.</p>
      </div>
    </footer>
  )
}
