import type { ReactNode } from "react"

import { RevealGroup } from "@/components/common/reveal-group"
import { SectionLink } from "@/components/layout/section-link"
import { cascadeDelay } from "@/lib/motion"
import { FOOTER_CONTACT_ID, FOOTER_NAV, type NavLink } from "@/lib/navigation"

type FooterColumnProps = {
  title: string
  column: number
  id?: string
  children: ReactNode
}

function FooterColumn({ title, column, id, children }: FooterColumnProps) {
  return (
    <div id={id} className="flex scroll-mt-20 flex-col gap-4">
      <h2
        className="reveal-item text-xs leading-4 font-medium text-white/70 uppercase"
        style={{ animationDelay: cascadeDelay(column, 0) }}
      >
        {title}
      </h2>
      {children}
    </div>
  )
}

function FooterLinks({ links, column }: { links: readonly NavLink[]; column: number }) {
  return (
    <ul className="flex flex-col gap-2">
      {links.map((link, index) => (
        <li
          key={link.href + link.label}
          className="reveal-item"
          style={{ animationDelay: cascadeDelay(column, index + 1) }}
        >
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
      <RevealGroup className="grid grid-cols-1 gap-8 px-4 py-10 sm:grid-cols-2 lg:gap-8 lg:px-8 lg:py-12 xl:grid-cols-4 xl:gap-6 xl:px-10 xl:py-15">
        <FooterColumn title="Union Bakery" column={0}>
          <FooterLinks links={FOOTER_NAV.brand} column={0} />
        </FooterColumn>

        <FooterColumn title="Get in touch" column={1} id={FOOTER_CONTACT_ID}>
          <ul className="flex flex-col gap-2">
            {FOOTER_NAV.contact.map((item, index) => (
              <li
                key={item.href}
                className="reveal-item flex items-baseline gap-1"
                style={{ animationDelay: cascadeDelay(1, index + 1) }}
              >
                <span className="text-xs leading-4">{item.prefix}</span>
                <FooterLink link={item} />
              </li>
            ))}
          </ul>
        </FooterColumn>

        <FooterColumn title="Connect with us" column={2}>
          <FooterLinks links={FOOTER_NAV.social} column={2} />
        </FooterColumn>

        <FooterColumn title="Links" column={3}>
          <FooterLinks links={FOOTER_NAV.legal} column={3} />
        </FooterColumn>
      </RevealGroup>

      <RevealGroup className="flex flex-col gap-1 border-t border-white/20 px-4 py-4 text-xs leading-4 font-medium text-white/70 sm:flex-row sm:gap-4 lg:px-8 xl:px-10">
        <p className="reveal-item" style={{ animationDelay: cascadeDelay(0, 0) }}>
          © 2024 The Union Group. All rights reserved.
        </p>
        <p className="reveal-item" style={{ animationDelay: cascadeDelay(1, 0) }}>
          Site by Antikode.
        </p>
      </RevealGroup>
    </footer>
  )
}
