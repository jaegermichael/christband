"use client"

import Image from "next/image"
import { useState } from "react"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { PageHeader } from "@/components/page-header"
import Link from "next/link"
import { SHOP_PRODUCTS } from "@/lib/shop-products"
import { PAYMENTS_OPEN } from "@/lib/launch"

const shopCategories = ["All", "Jewellery", "Apparel", "Bibles", "Stationery", "Music", "Spiritual Items", "Accessories"]

export default function ShopPage() {
  const [category, setCategory] = useState("All")
  const visibleProducts = category === "All" ? SHOP_PRODUCTS : SHOP_PRODUCTS.filter(product => product.category === category)

  return (
    <div className="flex min-h-[100dvh] flex-col">
      <Navbar />
      <main id="main-content" className="flex-1">
        <PageHeader
          artwork="/images/sections/shop.webp"
          badge="Shop"
          title="Christian Shop"
          description={PAYMENTS_OPEN ? "Browse faith-inspired merchandise, Bibles, apparel, and gifts. Prices shown in USD. Supporting local Christian artisans." : "A first look at the faith-inspired merchandise, Bibles, apparel, and gifts we are preparing."}
        />

        <section className="mx-auto max-w-7xl px-4 py-12">
          <p className="mb-4 text-sm text-muted-foreground">{PAYMENTS_OPEN ? "Browse product design previews and listed USD prices. Collection and delivery details are pending confirmation." : "These are design previews. The shop is not open for orders yet."}</p>
          {/* Category filters */}
          <div className="mb-8 flex flex-wrap gap-2">
            {shopCategories.map((cat) => (
              <button key={cat} type="button" onClick={() => setCategory(cat)} aria-pressed={category === cat} className={`rounded-full border px-4 py-2 text-sm transition-all ${category === cat ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card/50 text-foreground hover:border-secondary hover:bg-secondary/10"}`}>
                {cat}
              </button>
            ))}
          </div>

          {/* Products grid */}
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {visibleProducts.map((product) => (
              <div key={product.id} className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card/50 shadow-sm transition-all hover:border-secondary/50 hover:shadow-lg">
                <div className="relative aspect-square overflow-hidden bg-[#f5efe5]">
                  <Image src={product.image} alt={product.name + " design mockup"} fill sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="object-cover transition-transform duration-500 motion-safe:group-hover:scale-105" />
                  <span className="absolute bottom-3 left-3 rounded bg-white/95 px-2.5 py-1 text-[10px] font-semibold text-primary">AI design preview</span>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <span className="inline-block self-start rounded-full bg-primary/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase text-primary">{product.category}</span>
                  <h3 className="mt-2 font-serif font-bold text-foreground">{product.name}</h3>
                  <p className="mt-1 text-xs text-muted-foreground leading-relaxed">{product.description}</p>
                  {PAYMENTS_OPEN ? (<>
                  <div className="mt-auto pt-3">
                    <span className="font-serif text-lg font-bold text-primary">${product.amountUsd.toFixed(2)}</span>
                    <span className="ml-2 text-xs text-muted-foreground">USD</span>
                  </div>
                  <Link href={`/checkout?product=${encodeURIComponent(product.id)}`} className="mt-3 flex w-full items-center justify-center rounded-xl bg-primary px-3 py-2.5 text-center text-sm font-medium text-white transition-all hover:bg-primary/90">Checkout</Link>
                  </>) : (
                    <p className="mt-auto pt-4 text-sm font-semibold text-accent">Coming soon</p>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Payment info */}
          {PAYMENTS_OPEN && (
          <div id="payment-methods" className="mt-12 rounded-2xl border border-border bg-card/50 p-6 text-center">
            <h3 className="font-serif text-lg font-bold text-foreground">Payment Methods</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              We accept Paynow, EcoCash, OneMoney, bank transfer, and ZiG. International orders can pay via Visa/Mastercard.
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-3">
              {["Paynow", "EcoCash", "OneMoney", "ZiG", "Visa/Mastercard"].map((m) => (
                <span key={m} className="rounded-full border border-secondary/30 bg-background/50 px-4 py-1.5 text-xs font-medium text-secondary">{m}</span>
              ))}
            </div>
          </div>
          )}
        </section>
      </main>
      <Footer />
    </div>
  )
}
