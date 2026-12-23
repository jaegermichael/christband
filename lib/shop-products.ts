export type ShopProduct = { id: string; name: string; category: string; amountUsd: number; priceZIG?: string; description: string; image: string }

export const SHOP_PRODUCTS: ShopProduct[] = [
  { id: "faith-over-fear-shirt", name: "Faith Over Fear T-Shirt", category: "Apparel", amountUsd: 10, description: "Midnight black Christian streetwear with a gold cross and faith-inspired lettering.", image: "/images/shop/faith-over-fear-shirt.webp" },
  { id: "by-grace-cap", name: "By Grace Cap", category: "Apparel", amountUsd: 5, description: "Deep plum baseball cap with gold cross and By Grace embroidery.", image: "/images/shop/by-grace-cap.webp" },
  { id: "cross-necklace", name: "Christbrand Cross Necklace", category: "Jewellery", amountUsd: 12, priceZIG: "ZiG 45", description: "Elegant gold-plated cross pendant on a fine chain. A beautiful symbol of faith.", image: "/images/shop/cross-necklace.webp" },
  { id: "study-bible", name: "Shona/Ndebele Study Bible", category: "Bibles", amountUsd: 25, priceZIG: "ZiG 95", description: "Complete study Bible with commentary in Shona and Ndebele. Leather-bound edition.", image: "/images/shop/study-bible.webp" },
  { id: "daily-walk-journal", name: "Prayer Journal — Daily Walk", category: "Stationery", amountUsd: 8, priceZIG: "ZiG 30", description: "Guided prayer journal with 365 daily prompts. Gold-embossed cover.", image: "/images/shop/daily-walk-journal.webp" },
  { id: "worship-collection", name: "Worship Hymnal Collection", category: "Music", amountUsd: 10, priceZIG: "ZiG 38", description: "USB drive with 200+ worship songs from Zimbabwean gospel artists.", image: "/images/shop/worship-collection.webp" },
  { id: "anointing-oil", name: "Anointing Oil Gift Set", category: "Spiritual Items", amountUsd: 18, priceZIG: "ZiG 68", description: "Premium olive oil gift set with frankincense and myrrh blends. 3 bottles included.", image: "/images/shop/anointing-oil.webp" },
  { id: "church-calendar-2026", name: "Church Wall Calendar 2026", category: "Stationery", amountUsd: 5, priceZIG: "ZiG 19", description: "Beautiful calendar featuring Zimbabwean church photography and daily scripture verses.", image: "/images/shop/church-calendar.webp" },
  { id: "faith-wristbands", name: "Christbrand Wristband Pack", category: "Accessories", amountUsd: 3, priceZIG: "ZiG 11", description: "Pack of 5 silicone wristbands with faith-inspired messages. Purple and gold colours.", image: "/images/shop/faith-wristbands.webp" },
]

export function getShopProduct(id: string | null | undefined) { return SHOP_PRODUCTS.find((product) => product.id === id) ?? null }
