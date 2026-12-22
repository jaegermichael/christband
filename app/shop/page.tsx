"use client"

import Image from "next/image"
import { useState } from "react"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { PageHeader } from "@/components/page-header"
import { MessageCircle } from "lucide-react"

type Product = { name: string; category: string; price: string; priceZIG?: string; description: string; image: string }

const products: Product[] = [
  { name: "Faith Over Fear T-Shirt", category: "Apparel", price: "$10.00", description: "Midnight black Christian streetwear with a gold cross and faith-inspired lettering.", image: "/images/shop/faith-over-fear-shirt.webp" },
  { name: "By Grace Cap", category: "Apparel", price: "$5.00", description: "Deep plum baseball cap with gold cross and By Grace embroidery.", image: "/images/shop/by-grace-cap.webp" },
  { name: "Christbrand Cross Necklace", category: "Jewellery", price: "$12.00", priceZIG: "ZiG 45", description: "Elegant gold-plated cross pendant on a fine chain. A beautiful symbol of faith.", image: "/images/shop/cross-necklace.webp" },
  { name: "Shona/Ndebele Study Bible", category: "Bibles", price: "$25.00", priceZIG: "ZiG 95", description: "Complete study Bible with commentary in Shona and Ndebele. Leather-bound edition.", image: "/images/shop/study-bible.webp" },
  { name: "Prayer Journal — Daily Walk", category: "Stationery", price: "$8.00", priceZIG: "ZiG 30", description: "Guided prayer journal with 365 daily prompts. Gold-embossed cover.", image: "/images/shop/daily-walk-journal.webp" },
  { name: "Worship Hymnal Collection", category: "Music", price: "$10.00", priceZIG: "ZiG 38", description: "USB drive with 200+ worship songs from Zimbabwean gospel artists.", image: "/images/shop/worship-collection.webp" },
  { name: "Anointing Oil Gift Set", category: "Spiritual Items", price: "$18.00", priceZIG: "ZiG 68", description: "Premium olive oil gift set with frankincense and myrrh blends. 3 bottles included.", image: "/images/shop/anointing-oil.webp" },
  { name: "Church Wall Calendar 2026", category: "Stationery", price: "$5.00", priceZIG: "ZiG 19", description: "Beautiful calendar featuring Zimbabwean church photography and daily scripture verses.", image: "/images/shop/church-calendar.webp" },
  { name: "Christbrand Wristband Pack", category: "Accessories", price: "$3.00", priceZIG: "ZiG 11", description: "Pack of 5 silicone wristbands with faith-inspired messages. Purple and gold colours.", image: "/images/shop/faith-wristbands.webp" },
]

const shopCategories = ["All", "Jewellery", "Apparel", "Bibles", "Stationery", "Music", "Spiritual Items", "Accessories"]

export default function ShopPage() {
  const [category, setCategory] = useState("All")
  const visibleProducts = category === "All" ? products : products.filter(product => product.category === category)

  return (
    <div className="flex min-h-[100dvh] flex-col">
      <Navbar />
      <main id="main-content" className="flex-1">
        <PageHeader
          artwork="/images/sections/shop.webp"
          badge="Shop"
          title="Christian Shop"
          description="Browse faith-inspired merchandise, Bibles, apparel, and gifts. Prices in USD and ZiG. Supporting local Christian artisans."
        />

        <section className="mx-auto max-w-7xl px-4 py-12">
          <p className="mb-4 text-sm text-muted-foreground">Browse the current product design previews and indicative prices. Contact Christbrand to confirm availability.</p>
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
              <div key={product.name} className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card/50 shadow-sm transition-all hover:border-secondary/50 hover:shadow-lg">
                <div className="relative aspect-square overflow-hidden bg-[#f5efe5]">
                  <Image src={product.image} alt={product.name + " design mockup"} fill sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="object-cover transition-transform duration-500 motion-safe:group-hover:scale-105" />
                  <span className="absolute bottom-3 left-3 rounded bg-white/95 px-2.5 py-1 text-[10px] font-semibold text-primary">AI design preview</span>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <span className="inline-block self-start rounded-full bg-primary/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase text-primary">{product.category}</span>
                  <h3 className="mt-2 font-serif font-bold text-foreground">{product.name}</h3>
                  <p className="mt-1 text-xs text-muted-foreground leading-relaxed">{product.description}</p>
                  <div className="mt-auto pt-3">
                    <span className="font-serif text-lg font-bold text-primary">{product.price}</span>
                    <span className="ml-2 text-xs text-muted-foreground">{product.priceZIG ?? "USD"}</span>
                  </div>
                  <a href={`https://wa.me/263780396185?text=${encodeURIComponent(`Hello Christbrand, I am interested in the ${product.name} (${product.price} USD). Is it available?`)}`} target="_blank" rel="noreferrer" className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-3 py-2.5 text-center text-sm font-medium text-white transition-all hover:bg-primary/90">
                    <MessageCircle className="h-4 w-4" aria-hidden="true" /> Ask about availability
                  </a>
                </div>
              </div>
            ))}
          </div>

          {/* Payment info */}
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
        </section>
      </main>
      <Footer />
    </div>
  )
}