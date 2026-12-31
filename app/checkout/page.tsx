import Link from "next/link"
import { ArrowLeft, Check, CircleHelp, CreditCard, ShieldCheck } from "lucide-react"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { CheckoutForm } from "@/components/checkout/checkout-form"
import { getPaidPlan, PLANS, formatUsd } from "@/lib/plans"
import { getShopProduct } from "@/lib/shop-products"
import { notFound, redirect } from "next/navigation"
import { PAYMENTS_OPEN } from "@/lib/launch"
import { getPaynowConfig } from "@/lib/paynow"

export const dynamic = "force-dynamic"
export const metadata = { title: "Checkout | Christbrand" }

export default async function CheckoutPage({ searchParams }: { searchParams: Promise<{ plan?: string; product?: string }> }) {
  const { plan: planId, product: productId } = await searchParams
  if (!PAYMENTS_OPEN) redirect(productId ? "/shop" : "/membership")
  const product = getShopProduct(productId)
  if (productId !== undefined && !product) notFound()
  const plan = product ? { id: product.id, name: product.name, amountUsd: product.amountUsd, period: "1 item" } : getPaidPlan(planId) ?? PLANS.standard
  const backHref = product ? "/shop" : "/subscriptions"

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main id="main-content" className="flex-1 bg-muted/55">
        <div className="border-b border-border bg-white">
          <div className="mx-auto max-w-6xl px-5 py-8 sm:px-8 md:py-12">
            <Link href={backHref} className="inline-flex items-center gap-2 text-sm font-medium text-accent hover:underline"><ArrowLeft className="size-4" aria-hidden="true" />{product ? "Back to shop" : "Back to plans"}</Link>
            <p className="mt-6 text-xs font-bold uppercase tracking-[.22em] text-accent">{product ? "Christbrand shop" : "Christbrand membership"}</p>
            <h1 className="mt-3 font-serif text-4xl font-semibold tracking-tight text-primary sm:text-5xl">{product ? "Complete your order." : "A place to belong."}</h1>
            <p className="mt-3 max-w-xl text-sm leading-7 text-muted-foreground sm:text-base">{product ? "Review your product and complete payment through Paynow. Collection or delivery will be arranged with Christbrand." : "Review your subscription, choose a payment method and complete your payment through Paynow."}</p>
          </div>
        </div>
        <section aria-label={product ? "Product checkout" : "Subscription checkout"} className="mx-auto grid max-w-6xl items-start gap-6 px-5 py-8 sm:px-8 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] lg:gap-8 lg:py-12">
          <CheckoutForm plan={{ id: plan.id, name: plan.name, amountUsd: plan.amountUsd, period: plan.period }} productId={product?.id} productImage={product?.image} paymentsEnabled={Boolean(getPaynowConfig())} />
          <aside className="min-w-0 space-y-5 lg:sticky lg:top-32">
            <div className="overflow-hidden rounded-2xl border border-border bg-white">
              <div className="bg-primary px-6 py-6 text-white">
                <p className="text-xs font-bold uppercase tracking-[.2em] text-secondary">Order summary</p>
                <h2 className="mt-3 font-serif text-3xl">{plan.name}{product ? "" : " membership"}</h2>
                <p className="mt-2 text-sm text-white/80">{product ? "One item · design preview" : "One month on Christbrand"}</p>
              </div>
              <div className="px-6 py-6">
                <dl className="space-y-4 text-sm">
                  <div className="flex justify-between gap-3"><dt className="text-muted-foreground">{product ? "Product" : "Subscription"}</dt><dd className="font-semibold">{plan.name}</dd></div>
                  <div className="flex justify-between gap-3"><dt className="text-muted-foreground">{product ? "Quantity" : "Billing period"}</dt><dd>{product ? "1 item" : "1 month"}</dd></div>
                  <div className="flex justify-between gap-3"><dt className="text-muted-foreground">Currency</dt><dd>USD</dd></div>
                  <div className="flex items-baseline justify-between gap-3 border-t border-border pt-5"><dt className="font-bold">Total due</dt><dd className="font-serif text-4xl font-semibold">{formatUsd(plan.amountUsd)}<span className="ml-2 font-sans text-xs font-normal">USD</span></dd></div>
                </dl>
                <Link href={backHref} className="mt-5 inline-block text-sm font-semibold text-accent underline underline-offset-4">{product ? "Continue shopping" : "Choose a different plan"}</Link>
                <div className="mt-6 space-y-3 border-t border-border pt-5 text-sm leading-6 text-muted-foreground">
                  <p className="flex gap-2"><Check className="mt-1 size-4 shrink-0 text-accent" aria-hidden="true" />{product ? "Product artwork is an AI design preview. Collection and delivery details are pending confirmation." : "Each payment covers one month. Renew when you choose."}</p>
                  <p className="flex gap-2"><Check className="mt-1 size-4 shrink-0 text-accent" aria-hidden="true" />{product ? "Keep your payment reference for the Christbrand team to arrange fulfilment." : "After payment confirmation, the Christbrand team activates your plan."}</p>
                </div>
              </div>
            </div>
            <div className="rounded-2xl border border-border bg-white p-6">
              <h2 className="flex items-center gap-2 font-bold"><CircleHelp className="size-5 text-accent" aria-hidden="true" />Need a hand?</h2>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">For help with your order or payment, send the team your payment reference.</p>
              <a href="https://wa.me/263780396185" target="_blank" rel="noreferrer" className="mt-4 inline-block text-sm font-bold text-accent underline underline-offset-4">Chat with Christbrand</a>
            </div>
            <p className="flex items-start gap-2 px-2 text-xs leading-5 text-muted-foreground"><ShieldCheck className="mt-0.5 size-4 shrink-0" aria-hidden="true" />Card payments continue on Paynow. Mobile money payments are approved on your phone.</p>
            <div className="flex gap-4 px-2 text-xs text-muted-foreground"><Link href="/privacy" className="hover:underline">Privacy policy</Link><Link href="/terms" className="hover:underline">Terms of service</Link></div>
          </aside>
        </section>
      </main>
      <Footer />
    </div>
  )
}
