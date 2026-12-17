import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { PageHeader } from "@/components/page-header"
import { CheckoutForm } from "@/components/checkout/checkout-form"
import { getPaidPlan, PLANS } from "@/lib/plans"
import { getPaynowConfig } from "@/lib/paynow"

export const dynamic = "force-dynamic"

export const metadata = {
  title: "Checkout | Christbrand",
}

export default async function CheckoutPage({ searchParams }: { searchParams: Promise<{ plan?: string }> }) {
  const { plan: planId } = await searchParams
  const plan = getPaidPlan(planId) ?? PLANS.standard

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main id="main-content" className="flex-1">
        <PageHeader
          badge="Subscribe"
          title="Checkout"
          description="Complete your Christbrand subscription securely with Paynow."
        />
        <section className="mx-auto max-w-xl px-4 py-12">
          <CheckoutForm
            plan={{ id: plan.id, name: plan.name, amountUsd: plan.amountUsd, period: plan.period }}
            paymentsEnabled={Boolean(getPaynowConfig())}
          />
        </section>
      </main>
      <Footer />
    </div>
  )
}
