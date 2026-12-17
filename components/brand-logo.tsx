import Image from "next/image"
import { cn } from "@/lib/utils"

export function BrandLogo({ className, preload = false }: { className?: string; preload?: boolean }) {
  return (
    <span className={cn("relative block aspect-[5.15] overflow-hidden", className)}>
      <Image
        src="/images/christbrand-logo.png"
        alt="Christbrand"
        width={2172}
        height={724}
        unoptimized
        preload={preload}
        className="absolute left-1/2 top-1/2 h-auto w-[108%] max-w-none -translate-x-1/2 -translate-y-1/2"
      />
    </span>
  )
}
