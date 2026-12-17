"use client"

import { useEffect, useRef, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { ArrowUpRight, BriefcaseBusiness, CalendarDays, ChevronLeft, ChevronRight, Church, HandHeart, Pause, Play } from "lucide-react"

const quickRoutes = [
  { label: "Find a church", detail: "Explore congregations", href: "/churches", icon: Church },
  { label: "Request prayer", detail: "Share a prayer request", href: "/prayer", icon: HandHeart },
  { label: "Explore events", detail: "Browse gatherings", href: "/events", icon: CalendarDays },
  { label: "Browse the directory", detail: "Find Christian businesses", href: "/businesses", icon: BriefcaseBusiness },
]

const slides = [
  {
    label: "Faith",
    source: "/images/download (1).jpg",
    position: "object-[center_43%] md:object-[center_51%]",
    detail: "A place for believers, churches, pastors, ministries and Christian businesses across Zimbabwe to connect.",
    href: "/membership",
    action: "Join Christbrand",
  },
  {
    label: "Prayer",
    source: "/images/sections/prayer.webp",
    position: "object-center",
    detail: "Bring what is on your heart, share a prayer request and pray with others.",
    href: "/prayer",
    action: "Request prayer",
  },
  {
    label: "Gather",
    source: "/images/sections/events.webp",
    position: "object-center",
    detail: "Discover worship gatherings, conferences and ways to meet the wider Christian community.",
    href: "/events",
    action: "Explore events",
  },
]

const controlStyle = "grid size-11 shrink-0 place-items-center rounded-full border border-white/40 text-white hover:bg-white/15 focus-visible:outline-white"

export function Hero() {
  const previousControl = useRef<HTMLButtonElement>(null)
  const [active, setActive] = useState(0)
  const [playing, setPlaying] = useState(true)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const [visible, setVisible] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(true)

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)")
    const syncMotion = () => setReducedMotion(media.matches)
    const syncVisibility = () => setVisible(!document.hidden)
    syncMotion()
    syncVisibility()
    media.addEventListener("change", syncMotion)
    document.addEventListener("visibilitychange", syncVisibility)
    return () => {
      media.removeEventListener("change", syncMotion)
      document.removeEventListener("visibilitychange", syncVisibility)
    }
  }, [])

  const rotating = playing && visible && !hovered && !focused && !reducedMotion

  useEffect(() => {
    if (!rotating) return
    const timer = window.setInterval(() => setActive((current) => (current + 1) % slides.length), 7000)
    return () => window.clearInterval(timer)
  }, [rotating])

  function select(index: number) {
    setPlaying(false)
    setActive((index + slides.length) % slides.length)
  }

  return (
    <>
      <section
        aria-label="Christbrand highlights"
        aria-roledescription="carousel"
        className="relative isolate overflow-hidden bg-primary text-white"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocus={() => setFocused(true)}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false)
        }}
        onKeyDown={(event) => {
          if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return
          event.preventDefault()
          if (event.target instanceof HTMLAnchorElement) previousControl.current?.focus()
          select(active + (event.key === "ArrowLeft" ? -1 : 1))
        }}
      >
        <h1 className="sr-only">Christbrand, Zimbabwe’s Christian community</h1>
        {slides.map(({ label, source, position }, index) => (
          <div key={label} aria-hidden="true" className={`absolute inset-0 transition-opacity duration-700 motion-reduce:transition-none ${index === active ? "opacity-100" : "opacity-0"}`}>
            <Image src={source} alt="" fill preload={index === 0} loading={index === 0 ? undefined : "eager"} sizes="100vw" className={`object-cover ${position}`} />
          </div>
        ))}
        <div className="absolute inset-0 bg-[linear-gradient(0deg,#3A0E2A_5%,rgba(58,14,42,.96)_30%,rgba(58,14,42,.47)_57%,rgba(58,14,42,.16)_100%)] md:bg-[linear-gradient(90deg,#3A0E2A_14%,rgba(58,14,42,.98)_29%,rgba(58,14,42,.65)_57%,rgba(58,14,42,.16)_93%),linear-gradient(0deg,rgba(58,14,42,.58),transparent_38%)]" aria-hidden="true" />
        <div className="relative mx-auto grid min-h-[min(620px,calc(100svh-100px))] max-w-7xl content-end px-5 pb-36 pt-36 sm:px-8 md:min-h-[min(700px,calc(100svh-92px))] md:content-center md:px-10 md:pb-32 md:pt-20" aria-live={rotating ? "off" : "polite"}>
          {slides.map(({ label, detail, href, action }, index) => (
            <div key={label} aria-hidden={index !== active} inert={index !== active} role="group" aria-roledescription="slide" aria-label={`${index + 1} of ${slides.length}`} className={`col-start-1 row-start-1 self-end transition-opacity duration-500 motion-reduce:transition-none ${index === active ? "opacity-100" : "pointer-events-none opacity-0"}`}>
              <p className="mb-5 flex items-center gap-3 text-[10px] font-bold uppercase tracking-[0.19em] text-secondary sm:text-xs">
                <span className="h-px w-7 shrink-0 bg-secondary" aria-hidden="true" />
                Zimbabwe’s Christian community
              </p>
              <h2 className="font-serif text-[clamp(3.5rem,9.3vw,8.5rem)] font-semibold leading-[0.87] tracking-[-0.065em]">
                {label},<br /><span className="font-normal italic text-secondary">together.</span>
              </h2>
              <p className="mt-6 max-w-md text-sm leading-7 text-white/90 sm:text-lg sm:leading-8">{detail}</p>
              <Link href={href} className="mt-7 inline-flex min-h-12 items-center gap-3 rounded-lg bg-secondary px-5 py-3 text-sm font-bold text-secondary-foreground transition-colors hover:bg-[#FFD16A] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
                {action} <ArrowUpRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          ))}
        </div>
        <div className="absolute inset-x-0 bottom-14 mx-auto flex max-w-7xl items-center gap-2 px-5 sm:px-8 md:bottom-16 md:px-10">
          {!reducedMotion && (
            <button type="button" onClick={() => setPlaying((current) => !current)} aria-label={playing ? "Pause slide rotation" : "Play slide rotation"} className={controlStyle}>
              {playing ? <Pause aria-hidden="true" className="size-4" /> : <Play aria-hidden="true" className="size-4" />}
            </button>
          )}
          <button ref={previousControl} type="button" onClick={() => select(active - 1)} aria-label="Previous slide" className={controlStyle}><ChevronLeft aria-hidden="true" className="size-5" /></button>
          {slides.map(({ label }, index) => (
            <button key={label} type="button" aria-label={`Show ${label} slide`} aria-current={index === active ? "true" : undefined} onClick={() => select(index)} className="grid size-8 shrink-0 place-items-center rounded-full focus-visible:outline-white">
              <span className={`size-2.5 rounded-full ${index === active ? "bg-secondary" : "border border-white bg-transparent"}`} aria-hidden="true" />
            </button>
          ))}
          <button type="button" onClick={() => select(active + 1)} aria-label="Next slide" className={controlStyle}><ChevronRight aria-hidden="true" className="size-5" /></button>
        </div>
      </section>

      <nav aria-label="Explore Christbrand" className="relative z-10 mx-auto -mt-9 max-w-7xl px-4 sm:px-8 md:-mt-12 md:px-10">
        <div className="grid grid-cols-2 overflow-hidden rounded-2xl border border-border bg-white shadow-[0_18px_50px_rgba(58,14,42,.12)] md:grid-cols-4">
          {quickRoutes.map(({ label, detail, href, icon: Icon }, index) => (
            <Link
              key={href}
              href={href}
              className={`group flex min-w-0 flex-col gap-2 border-border p-3.5 transition-colors hover:bg-muted focus-visible:z-10 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent sm:p-5 xl:flex-row xl:items-center xl:gap-3 ${index % 2 ? "border-l" : ""} ${index > 1 ? "border-t md:border-t-0" : ""} ${index === 2 ? "md:border-l" : ""}`}
            >
              <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-accent text-secondary sm:size-11">
                <Icon className="size-4 sm:size-5" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block text-xs font-bold leading-snug text-foreground sm:text-sm">{label}</span>
                <span className="mt-1 block text-[11px] leading-snug text-muted-foreground sm:text-xs">{detail}</span>
              </span>
            </Link>
          ))}
        </div>
      </nav>
    </>
  )
}
