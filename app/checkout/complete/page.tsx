import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { PageHeader } from "@/components/page-header"
import { PaymentStatusCard } from "@/components/checkout/payment-status"

export const dynamic = "force-dynamic"

export const metadata = {
  title: "Payment status | Christbrand",
}

export default async function CheckoutCompletePage({ searchParams }: { searchParams: Promise<{ ref?: string }> }) {
  const { ref } = await searchParams

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main id="main-content" className="flex-1">
        <PageHeader badge="Subscribe" title="Payment Status" description="We're confirming your payment with Paynow." />
        <section className="mx-auto max-w-xl px-4 py-12">
          <PaymentStatusCard reference={ref ?? ""} />
        </section>
      </main>
      <Footer />
    </div>
  )
}
