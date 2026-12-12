import { createHash } from "node:crypto"

// Minimal Paynow Zimbabwe client (https://developers.paynow.co.zw).
// Paynow exchanges URL-encoded key/value messages over HTTP POST. Every message
// carries a hash: SHA512 (uppercase hex) of all values in order, followed by the
// integration key. Never expose the key or hashes to the browser.

export type PaynowMobileMethod = "ecocash" | "onemoney"

export type PaynowConfig = {
  integrationId: string
  integrationKey: string
  authEmail?: string
  apiBase: string
}

export function getPaynowConfig(): PaynowConfig | null {
  const integrationId = process.env.PAYNOW_INTEGRATION_ID?.trim()
  const integrationKey = process.env.PAYNOW_INTEGRATION_KEY?.trim()
  if (!integrationId || !integrationKey) return null

  return {
    integrationId,
    integrationKey,
    // Required while the integration is in Paynow test mode (must be the merchant's login email).
    authEmail: process.env.PAYNOW_AUTH_EMAIL?.trim() || undefined,
    // Overridable only so the flow can be tested against a local mock.
    apiBase: (process.env.PAYNOW_API_BASE || "https://www.paynow.co.zw").replace(/\/$/, ""),
  }
}

export function paynowHash(values: string[], integrationKey: string) {
  return createHash("sha512").update(values.join("") + integrationKey, "utf8").digest("hex").toUpperCase()
}

// Parse a Paynow reply or status update into ordered pairs, keeping the original order for hashing.
export function parsePaynowMessage(body: string) {
  const entries: [string, string][] = []
  new URLSearchParams(body).forEach((value, key) => entries.push([key.toLowerCase(), value]))
  return entries
}

export function verifyPaynowHash(entries: [string, string][], integrationKey: string) {
  const received = entries.find(([key]) => key === "hash")?.[1]?.toUpperCase()
  if (!received) return false
  const values = entries.filter(([key]) => key !== "hash").map(([, value]) => value)
  const expected = paynowHash(values, integrationKey)
  if (expected.length !== received.length) return false
  let diff = 0
  for (let i = 0; i < expected.length; i += 1) diff |= expected.charCodeAt(i) ^ received.charCodeAt(i)
  return diff === 0
}

function toObject(entries: [string, string][]) {
  return Object.fromEntries(entries) as Record<string, string | undefined>
}

export class PaynowError extends Error {}

async function post(config: PaynowConfig, url: string, fields: [string, string][]) {
  const values = fields.map(([, value]) => value)
  const body = new URLSearchParams([...fields, ["hash", paynowHash(values, config.integrationKey)]])
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: body.toString(),
    cache: "no-store",
  })
  const entries = parsePaynowMessage(await response.text())
  const data = toObject(entries)

  if (data.status?.toLowerCase() === "error") {
    throw new PaynowError(data.error || "Paynow returned an error.")
  }
  if (!verifyPaynowHash(entries, config.integrationKey)) {
    throw new PaynowError("Paynow reply failed hash verification.")
  }
  return data
}

type BaseRequest = {
  reference: string
  amount: number
  additionalInfo: string
  returnUrl: string
  resultUrl: string
}

function baseFields(config: PaynowConfig, req: BaseRequest): [string, string][] {
  return [
    ["id", config.integrationId],
    ["reference", req.reference],
    ["amount", req.amount.toFixed(2)],
    ["additionalinfo", req.additionalInfo],
    ["returnurl", req.returnUrl],
    ["resulturl", req.resultUrl],
  ]
}

// Standard checkout: the customer is redirected to Paynow to pay by card, mobile money, etc.
export async function initiateWebPayment(config: PaynowConfig, req: BaseRequest & { email?: string }) {
  const fields = baseFields(config, req)
  const authEmail = config.authEmail || req.email
  if (authEmail) fields.push(["authemail", authEmail])
  fields.push(["status", "Message"])

  const data = await post(config, `${config.apiBase}/interface/initiatetransaction`, fields)
  if (!data.browserurl || !data.pollurl) throw new PaynowError("Paynow reply was missing the payment link.")
  return { browserUrl: data.browserurl, pollUrl: data.pollurl }
}

// Express checkout: Paynow sends a payment prompt to the customer's EcoCash/OneMoney phone.
export async function initiateMobilePayment(
  config: PaynowConfig,
  req: BaseRequest & { email: string; phone: string; method: PaynowMobileMethod }
) {
  const fields = baseFields(config, req)
  fields.push(["authemail", config.authEmail || req.email])
  fields.push(["phone", req.phone])
  fields.push(["method", req.method])
  fields.push(["status", "Message"])

  const data = await post(config, `${config.apiBase}/interface/remotetransaction`, fields)
  if (!data.pollurl) throw new PaynowError("Paynow reply was missing the poll link.")
  return { pollUrl: data.pollurl, instructions: data.instructions, paynowReference: data.paynowreference }
}

export type PaynowStatus = {
  reference?: string
  amount?: string
  paynowReference?: string
  status: string
}

// Ask Paynow for the current status of a transaction. Only Paynow's own poll URLs are allowed.
export async function pollPaynow(config: PaynowConfig, pollUrl: string): Promise<PaynowStatus> {
  if (!pollUrl.startsWith(`${config.apiBase}/`)) throw new PaynowError("Unexpected poll URL.")
  const response = await fetch(pollUrl, { method: "POST", cache: "no-store" })
  const entries = parsePaynowMessage(await response.text())
  if (!verifyPaynowHash(entries, config.integrationKey)) throw new PaynowError("Paynow status failed hash verification.")
  const data = toObject(entries)
  return {
    reference: data.reference,
    amount: data.amount,
    paynowReference: data.paynowreference,
    status: data.status || "Unknown",
  }
}

export function isPaidStatus(status: string) {
  return ["paid", "awaiting delivery", "delivered"].includes(status.toLowerCase())
}

export function isFailedStatus(status: string) {
  return ["cancelled", "failed", "disputed"].includes(status.toLowerCase())
}
