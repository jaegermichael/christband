import Image from "next/image"
import { Cross } from "lucide-react"

interface PageHeaderProps {
  title: string
  description: string
  badge?: string
  artwork?: string
}

export function PageHeader({ title, description, badge, artwork }: PageHeaderProps) {
  return (
    <section className="relative isolate overflow-hidden border-b border-secondary/20 bg-accent">
      {artwork && (
        <>
          <Image
            src={artwork}
            alt=""
            fill
            loading="eager"
            sizes="(min-width: 768px) 65vw, 100vw"
            className="object-cover object-[center_57%] md:left-auto! md:w-[65%]! md:object-[center_64%]"
          />
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(58,14,42,.96),rgba(58,14,42,.56)),linear-gradient(0deg,rgba(58,14,42,.6),transparent)] md:bg-[linear-gradient(90deg,#3A0E2A_30%,rgba(58,14,42,.86)_48%,rgba(58,14,42,.1)_100%)]" />
        </>
      )}
      <div className={`relative mx-auto flex max-w-7xl flex-col justify-center px-5 sm:px-8 ${artwork ? "min-h-[19rem] py-14 md:min-h-[22rem]" : "py-16 md:py-20"}`}>
        {badge && <div className="mb-5 inline-flex w-fit items-center gap-2 border-l-2 border-secondary pl-3 text-xs font-bold uppercase tracking-[0.24em] text-secondary"><Cross className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />{badge}</div>}
        <h1 className="max-w-xl font-serif text-4xl font-semibold leading-tight tracking-[-0.03em] text-white md:text-6xl">{title}</h1>
        <p className="mt-5 max-w-md text-base leading-7 text-white/90 md:text-lg">{description}</p>
      </div>
    </section>
  )
}
