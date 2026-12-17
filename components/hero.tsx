import Image from "next/image"
import Link from "next/link"
import { ArrowUpRight, BriefcaseBusiness, CalendarDays, Church, HandHeart } from "lucide-react"

const quickRoutes = [
  { label: "Find a church", detail: "Explore congregations", href: "/churches", icon: Church },
  { label: "Request prayer", detail: "Share a prayer request", href: "/prayer", icon: HandHeart },
  { label: "Explore events", detail: "Browse gatherings", href: "/events", icon: CalendarDays },
  { label: "Browse the directory", detail: "Find Christian businesses", href: "/businesses", icon: BriefcaseBusiness },
]

export function Hero() {
  return (
    <>
      <section aria-labelledby="home-title" className="relative isolate flex min-h-[min(620px,calc(100svh-100px))] md:min-h-[min(700px,calc(100svh-92px))] items-end overflow-hidden bg-primary text-white md:items-center">
        <Image
          src="/images/download (1).jpg"
          alt=""
          fill
          preload
          sizes="100vw"
          className="object-cover object-[center_43%] md:object-[center_51%]"
        />
        <div className="absolute inset-0 bg-[linear-gradient(0deg,#3A0E2A_5%,rgba(58,14,42,.96)_30%,rgba(58,14,42,.47)_57%,rgba(58,14,42,.16)_100%)] md:bg-[linear-gradient(90deg,#3A0E2A_14%,rgba(58,14,42,.98)_29%,rgba(58,14,42,.65)_57%,rgba(58,14,42,.16)_93%),linear-gradient(0deg,rgba(58,14,42,.58),transparent_38%)]" aria-hidden="true" />
        <div className="relative mx-auto w-full max-w-7xl px-5 pb-20 pt-44 sm:px-8 md:px-10 md:pb-28 md:pt-24">
          <p className="mb-5 flex items-center gap-3 text-[10px] font-bold uppercase tracking-[0.19em] text-secondary sm:text-xs">
            <span className="h-px w-7 shrink-0 bg-secondary" aria-hidden="true" />
            Zimbabwe’s Christian community
          </p>
          <h1 id="home-title" className="font-serif text-[clamp(3.5rem,9.3vw,8.5rem)] font-semibold leading-[0.87] tracking-[-0.065em]">
            Faith,<br /><span className="font-normal italic text-secondary">together.</span>
          </h1>
          <p className="mt-6 max-w-md text-sm leading-7 text-white/90 sm:text-lg sm:leading-8">
            A place for believers, churches, pastors, ministries and Christian businesses across Zimbabwe to connect.
          </p>
          <Link href="/membership" className="mt-7 inline-flex min-h-12 items-center gap-3 rounded-lg bg-secondary px-5 py-3 text-sm font-bold text-secondary-foreground transition-colors hover:bg-[#FFD16A] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
            Join Christbrand <ArrowUpRight className="size-4" aria-hidden="true" />
          </Link>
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
