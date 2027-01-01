'use client'

import { useRef, useState } from "react"
import Link from "next/link"
import { BrandLogo } from "@/components/brand-logo"
import { Menu, X, Cross, ChevronDown, MessageCircle, CircleUserRound } from "lucide-react"
import { forgetMember, useMemberName } from "@/lib/member-name"

const navLinks = [
  { label: "Home", href: "/" },
  {
    label: "Directories",
    href: "/churches",
    children: [
      { label: "Churches", href: "/churches" },
      { label: "Pastors", href: "/pastors" },
      { label: "Ministries", href: "/organisations" },
      { label: "Christian businesses", href: "/businesses" },
    ],
  },
  { label: "Events", href: "/events" },
  { label: "Shop", href: "/shop" },
  { label: "Prayer", href: "/prayer" },
  {
    label: "Resources",
    href: "/devotionals",
    children: [
      { label: "Devotionals", href: "/devotionals" },
      { label: "Christian books", href: "/books" },
      { label: "Gospel music", href: "/gospel" },
    ],
  },
  { label: "Membership", href: "/membership" },
]

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [openDropdown, setOpenDropdown] = useState<string | null>(null)

  const [memberOpen, setMemberOpen] = useState(false)
  const memberName = useMemberName()

  const mobileToggle = useRef<HTMLButtonElement>(null)

  const closeMobile = () => {
    setMobileOpen(false)
    setOpenDropdown(null)
  }

  return (
    <header onKeyDown={(event) => {
      if (event.key === "Escape" && mobileOpen) {
        closeMobile()
        mobileToggle.current?.focus()
      }
    }} className="sticky top-0 z-50 w-full border-b border-border bg-white">
      <div className="border-b border-white/10 bg-accent text-xs text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-2">
          <span className="flex items-center gap-2 font-medium tracking-wide">
            <Cross className="h-3.5 w-3.5 shrink-0 text-secondary" aria-hidden="true" />
            One platform. One community. Many churches. One Christ.
          </span>
          <div className="hidden items-center gap-4 md:flex">
            <a href="https://wa.me/263780396185" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 hover:text-secondary">
              <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
              WhatsApp +263 78 039 6185
            </a>
            <a href="tel:+263242485604" className="hover:text-secondary">Call +263 24 2485604</a>
          </div>
        </div>
      </div>

      <nav className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 xl:gap-6 py-3" aria-label="Main navigation">
        <Link href="/" className="group flex shrink-0 items-center gap-2" onClick={closeMobile}>
          <BrandLogo preload className="w-44 sm:w-52" />
        </Link>

        <div className="hidden items-center gap-0.5 xl:flex">
          {navLinks.map((link) =>
            link.children ? (
              <div key={link.label} className="relative" onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) setOpenDropdown(null)
              }} onKeyDown={(event) => {
                if (event.key === "Escape" && openDropdown === link.label) {
                  setOpenDropdown(null)
                  event.currentTarget.querySelector("button")?.focus()
                }
              }}>
                <button
                  type="button"
                  onClick={() => setOpenDropdown(openDropdown === link.label ? null : link.label)}
                  aria-controls={openDropdown === link.label ? `desktop-${link.label.toLowerCase()}` : undefined}
                  aria-expanded={openDropdown === link.label}
                  className="flex items-center gap-1 rounded-md px-3 py-2 text-sm font-medium text-primary hover:bg-muted hover:text-accent"
                >
                  {link.label}
                  <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                {openDropdown === link.label && (
                  <div className="absolute left-0 top-full z-50 min-w-[210px] rounded-lg border border-secondary/25 bg-primary p-2 shadow-2xl" id={`desktop-${link.label.toLowerCase()}`}>
                    {link.children.map((child) => (
                      <Link key={child.href} href={child.href} onClick={() => setOpenDropdown(null)} className="block rounded-md px-3 py-2 text-sm text-white/85 hover:bg-secondary/10 hover:text-secondary">
                        {child.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <Link key={link.href} href={link.href} className="rounded-md px-3 py-2 text-sm font-medium text-primary hover:bg-muted hover:text-accent">
                {link.label}
              </Link>
            ),
          )}
        </div>

        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          {memberName ? (
            <div className="relative min-w-0" onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) setMemberOpen(false)
            }} onKeyDown={(event) => {
              if (event.key === "Escape") setMemberOpen(false)
            }}>
              <button type="button" onClick={() => setMemberOpen(!memberOpen)} aria-expanded={memberOpen} aria-label={`Signed up as ${memberName}`} className="flex max-w-full items-center gap-1.5 rounded-md bg-secondary px-2.5 py-2 text-sm font-bold text-secondary-foreground hover:bg-[#FFD27C]">
                <CircleUserRound className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span className="max-w-[5.5rem] truncate sm:max-w-[10rem]">{memberName}</span>
              </button>
              {memberOpen && (
                <div className="absolute right-0 top-full z-50 mt-2 w-56 rounded-lg border border-border bg-white p-3 text-primary shadow-2xl">
                  <p className="break-words text-sm font-semibold">Welcome, {memberName}</p>
                  <button type="button" onClick={() => { forgetMember(); setMemberOpen(false) }} className="mt-2 w-full rounded-md border border-border px-3 py-2 text-left text-sm hover:bg-muted">Not you? Sign out</button>
                </div>
              )}
            </div>
          ) : (
          <Link href="/membership" className="hidden rounded-md bg-secondary px-4 py-2 text-sm font-bold text-secondary-foreground shadow-[0_8px_24px_rgba(242,174,28,0.2)] hover:-translate-y-0.5 hover:bg-[#FFD27C] md:block">
            Join the community
          </Link>
          )}
          <button ref={mobileToggle} type="button" onClick={() => mobileOpen ? closeMobile() : setMobileOpen(true)} className="shrink-0 rounded-md border border-border p-2 text-primary hover:border-accent hover:text-accent xl:hidden" aria-label="Toggle navigation menu" aria-expanded={mobileOpen} aria-controls={mobileOpen ? "mobile-menu" : undefined}>
            {mobileOpen ? <X className="h-6 w-6" aria-hidden="true" /> : <Menu className="h-6 w-6" aria-hidden="true" />}
          </button>
        </div>
      </nav>

      {mobileOpen && (
        <div id="mobile-menu" className="max-h-[60dvh] overflow-y-auto border-t border-secondary/20 bg-primary px-4 pb-5 xl:hidden">
          {navLinks.map((link) =>
            link.children ? (
              <div key={link.label} className="border-b border-white/10">
                <button type="button" onClick={() => setOpenDropdown(openDropdown === link.label ? null : link.label)} aria-expanded={openDropdown === link.label} className="flex w-full items-center justify-between py-3 text-left text-sm font-semibold text-white">
                  {link.label}
                  <ChevronDown className={`h-4 w-4 transition-transform ${openDropdown === link.label ? "rotate-180" : ""}`} aria-hidden="true" />
                </button>
                {openDropdown === link.label && (
                  <div className="mb-2 ml-3 border-l border-secondary/50 pl-3">
                    {link.children.map((child) => (
                      <Link key={child.href} href={child.href} onClick={closeMobile} className="block py-2 text-sm text-white/70 hover:text-secondary">{child.label}</Link>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <Link key={link.href} href={link.href} onClick={closeMobile} className="block border-b border-white/10 py-3 text-sm font-semibold text-white hover:text-secondary">{link.label}</Link>
            ),
          )}
          {!memberName && <Link href="/membership" onClick={closeMobile} className="mt-4 block rounded-md bg-secondary px-4 py-3 text-center text-sm font-bold text-secondary-foreground">Join the community</Link>}
        </div>
      )}
    </header>
  )
}
