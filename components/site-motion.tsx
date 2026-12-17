"use client"

import { useEffect } from "react"
import { usePathname } from "next/navigation"

export function SiteMotion() {
  const pathname = usePathname()

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)")
    let observer: IntersectionObserver | undefined
    const reset = () => {
      observer?.disconnect()
      document.querySelectorAll("[data-reveal]").forEach((element) => element.removeAttribute("data-reveal"))
    }
    const setup = () => {
      reset()
      if (media.matches || !("IntersectionObserver" in window)) return
      observer = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.setAttribute("data-reveal", "visible")
            observer?.unobserve(entry.target)
          }
        }
      }, { threshold: 0.08 })
      document.querySelectorAll("main > section, main > nav, #platform-map-heading, main section h2").forEach((element) => {
        if (element.getBoundingClientRect().top > window.innerHeight * 0.95) {
          element.setAttribute("data-reveal", "waiting")
          observer?.observe(element)
        }
      })
    }
    setup()
    media.addEventListener("change", setup)
    return () => {
      reset()
      media.removeEventListener("change", setup)
    }
  }, [pathname])

  return null
}
