// Subscription plans shown on /subscriptions. The checkout API reads prices from
// here, never from the browser, so a visitor can't change what they pay.
// Prices are as currently published on the site; ChristBand confirms them.
export type PlanId = "free" | "standard" | "premium"

export type Plan = {
  id: PlanId
  name: string
  amountUsd: number
  period: string
}

export const PLANS: Record<PlanId, Plan> = {
  free: { id: "free", name: "Free", amountUsd: 0, period: "forever" },
  standard: { id: "standard", name: "Standard", amountUsd: 5, period: "per month" },
  premium: { id: "premium", name: "Premium", amountUsd: 15, period: "per month" },
}

export function getPaidPlan(id: string | null | undefined): Plan | null {
  if (!id || !Object.prototype.hasOwnProperty.call(PLANS, id)) return null
  const plan = PLANS[id as PlanId]
  return plan.amountUsd > 0 ? plan : null
}

export function formatUsd(amount: number) {
  return `$${Number.isInteger(amount) ? amount : amount.toFixed(2)}`
}
