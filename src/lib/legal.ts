/**
 * Legal page TEMPLATES. These are starting skeletons for a qualified Indian lawyer to review and complete.
 * They are NOT legal advice and creating them does not make the business compliant with any law.
 * `[[double-bracket]]` text marks decisions/wording a professional must supply; a page cannot be published
 * while any remain. `{{tokens}}` are filled from admin-confirmed settings at display time.
 */
export type LegalTemplate = { slug: string; title: string; body: string };

export const TEMPLATES: LegalTemplate[] = [
  { slug: "terms", title: "Terms of Service", body: `## About these terms
These terms govern use of {{brandName}}, operated by {{legalName}} ("we", "us"). [[Lawyer: governing law, jurisdiction and dispute-resolution wording.]]

## What {{brandName}} is
{{brandName}} is an online platform where customers can discover ceremonies and request services from independent pandits. [[Lawyer: confirm the marketplace/intermediary characterisation and describe our role precisely.]]

## Accounts
- You must provide accurate information and keep your login secure.
- [[Lawyer: minimum age and capacity requirements.]]

## Bookings and payments
- A pandit sends a quote with a fee breakdown. Nothing is charged until you accept the quote and pay.
- A booking is confirmed only after payment is received and the slot is secured.
- Fees and taxes are shown before you pay. [[Lawyer: tax/GST invoicing wording.]]

## Cancellations and refunds
See the Cancellation Policy and Refund Policy.

## Conduct
[[Lawyer: acceptable use, prohibited conduct, content and review rules.]]

## Liability
[[Lawyer: limitation of liability and disclaimers appropriate for the service and Indian consumer law.]]

## Contact
{{supportEmail}}` },
  { slug: "privacy", title: "Privacy Policy", body: `## Who we are
{{legalName}} ("{{brandName}}") is responsible for personal data collected through this site. Contact: {{supportEmail}}.

## What we collect
- Account details (name, email, phone if provided).
- Booking details (ceremony, date, venue address, notes).
- For pandits: profile details and verification documents (stored privately; visible only to authorised administrators).
- Payment status and references. We never see or store full card numbers; payments are handled by our payment provider.

## Why we use it
To run bookings and payments, verify pandits, prevent fraud, provide support and meet legal obligations. [[Lawyer: lawful bases / consent wording and notice requirements under applicable Indian data-protection law.]]

## Sharing
- With the pandit you book (details needed to perform the service).
- With payment, email and hosting providers acting on our behalf. [[List processors and data locations.]]

## Retention and deletion
[[Lawyer: retention periods by data type.]] You can ask us to delete your account at {{supportEmail}}.

## Your rights and grievances
[[Lawyer: data-principal rights and how to exercise them.]] Grievance contact: {{grievanceOfficer}}.

## Cookies and analytics
[[Describe cookies/analytics actually in use and the consent mechanism.]]` },
  { slug: "cancellation", title: "Cancellation Policy", body: `## Customer cancellations
- Before you accept a quote: cancel any time at no charge.
- After payment: if you cancel at least {{fullRefundHours}} hours before the ceremony start time, you receive a full refund.
- If you cancel later than that, you receive {{latePartialRefundPercent}}% of the amount paid.

## Pandit cancellations
If a pandit cancels a confirmed booking, you receive a full refund.

## Unconfirmed requests
Requests and quotes expire after {{quoteValidityHours}} hours of inactivity, and the held time slot is released.

[[Lawyer: confirm these terms are fair and clearly disclosed, and cover force majeure and rescheduling.]]` },
  { slug: "refunds", title: "Refund Policy", body: `## How refunds work
Approved refunds are returned to the original payment method. Timing depends on your bank or payment provider; we start the refund immediately once approved. [[Confirm typical timelines with the payment provider.]]

## When you are refunded
- Cancellations as described in the Cancellation Policy.
- Payments we could not turn into a confirmed booking (for example the slot was taken or the request had expired): refunded in full automatically.
- Duplicate payments: refunded in full.

## Disputes
Contact {{supportEmail}} with your booking reference. [[Lawyer: dispute process and escalation.]]` },
  { slug: "marketplace-disclaimer", title: "Marketplace Disclaimer", body: `## Independent pandits
Pandits on {{brandName}} are independent service providers. We verify identity documents before showing a "Verified" badge, but we do not control how a ceremony is performed. [[Lawyer: scope of verification and of our responsibility.]]

## Religious practice varies
Rituals, mantras, samagri and timing differ by region, tradition and family custom. Descriptions on this site are general information. Your pandit will confirm the exact procedure.

## No guarantees
We do not promise any particular religious, personal or financial outcome from any ceremony.

## Prices
Prices shown on the Platform are listed prices. The amount you pay is the pandit's accepted quote, which may differ for travel, samagri or other extras.` },
  { slug: "provider-terms", title: "Provider Terms", body: `## Who may join
Pandits who complete identity verification and are approved by our team. [[Lawyer: eligibility, independent-contractor status and any licensing requirements.]]

## Your obligations
- Keep your profile, availability and pricing accurate.
- Respond to requests promptly and perform confirmed bookings as agreed.
- Do not take bookings or payments for platform customers outside the platform. [[Lawyer: confirm enforceability.]]

## Fees and settlement
The platform fee is currently {{platformFeePercent}}% of the booking amount, added on top of your quote. Amounts owed to you are shown under Earnings. [[Lawyer: settlement timing, tax deduction, and payout terms once payouts are enabled.]]

## Subscription
To be listed, pandits pay a subscription of {{providerMonthlyFee}} per month or {{providerAnnualFee}} per year (plus applicable taxes). It must be active to submit a profile for review, to stay visible and to take new requests; bookings already confirmed are unaffected if it lapses. [[Lawyer/accountant: refund and cancellation of subscription fees (including if a profile is not approved), GST invoicing, price changes and notice, and what happens on lapse.]]

## Cancellations
If you cancel a confirmed booking the customer is refunded in full. [[Lawyer: penalties, if any.]]

## Suspension
We may suspend profiles that breach these terms or fail re-verification. [[Lawyer: notice and appeal process.]]` },
  { slug: "grievance", title: "Grievance & Support Contact", body: `## Contact us
Support email: {{supportEmail}}

## Grievance officer
{{grievanceOfficer}}

## Registered office
{{legalName}}, {{registeredAddress}}

[[Lawyer: acknowledgement and resolution timelines and any mandatory officer details required for this business.]]` },
  { slug: "payments-and-fees", title: "Payment & Fee Disclosure", body: `## What you pay
The total in your quote includes: the pandit's fee, any samagri, travel, additional priests or accommodation the pandit lists, our platform service fee ({{platformFeePercent}}%), and applicable taxes ({{taxPercent}}%). The full breakdown is shown before you pay. [[Lawyer/accountant: confirm fee and tax description and invoicing.]]

## How you pay
Payments are processed by our payment provider on its secure page. {{brandName}} never sees or stores your full card details.

## When you are charged
Only after you accept a quote. Your booking is confirmed once payment succeeds.

## Customers in the United States and United Kingdom
Ceremonies for these customers are performed online. Their prices are shown in US dollars or pounds and are three times the price in India, converted at the exchange rate we set. [[Accountant/lawyer: confirm cross-border payment, currency conversion and tax treatment.]]` },
  { slug: "seva-terms", title: "Charity & Seva Terms", body: `## What a seva contribution is
A voluntary contribution made through {{brandName}} toward the causes listed on the Charity & Seva page: temple development, education, sculpting of gods and goddesses, sacred art, and training for pandits.

## Who receives it
[[Lawyer: state precisely which legal entity receives and applies these funds. A private limited company generally cannot issue tax-exempt donation receipts; funds for charitable purposes usually need to be held by a registered trust or Section 8 company. Confirm structure before this feature is enabled.]]

## Tax
Unless and until this page says otherwise, contributions are not tax-deductible and no tax-exemption receipt is issued. [[Lawyer: Section 80G / 12A status, if any.]]

## Contributions from outside India
[[Lawyer: confirm whether foreign contributions (US dollars, pounds) require FCRA registration or other approvals for the receiving entity before accepting them.]]

## Refunds
Contributions are voluntary and non-refundable once received, except where required by law or in case of a payment error. Contact {{supportEmail}}.

## How funds are used
Funds are applied to the cause you choose. [[Lawyer/business: describe how funds are pooled, allocated and reported, and any administrative costs retained.]]` },
];

const COMPANY_TOKENS = ["supportEmail", "registeredAddress", "grievanceOfficer", "cin", "gstin"] as const;
export type SettingsLike = {
  legalName: string; brandName: string; supportEmail: string | null; registeredAddress: string | null; grievanceOfficer: string | null; cin: string | null; gstin: string | null;
  detailsConfirmed: boolean; providerMonthlyFeePaise: number; providerAnnualFeePaise: number; fullRefundHours: number; latePartialRefundBps: number; platformFeeBps: number; taxBps: number; quoteValidityHours: number;
};
const pct = (bps: number) => String(bps / 100);
const inr = (paise: number) => "₹" + (paise / 100).toLocaleString("en-IN");

export function renderTokens(body: string, s: SettingsLike): string {
  const company = (v: string | null) => (s.detailsConfirmed && v ? v : "[not yet provided]");
  const map: Record<string, string> = {
    legalName: s.legalName, brandName: s.brandName, supportEmail: company(s.supportEmail), registeredAddress: company(s.registeredAddress), grievanceOfficer: company(s.grievanceOfficer),
    cin: company(s.cin), gstin: company(s.gstin), fullRefundHours: String(s.fullRefundHours), latePartialRefundPercent: pct(s.latePartialRefundBps),
    providerMonthlyFee: inr(s.providerMonthlyFeePaise), providerAnnualFee: inr(s.providerAnnualFeePaise), platformFeePercent: pct(s.platformFeeBps), taxPercent: pct(s.taxBps), quoteValidityHours: String(s.quoteValidityHours),
  };
  return body.replace(/\{\{(\w+)\}\}/g, (_, k: string) => map[k] ?? `{{${k}}}`);
}

/** Reasons a page may NOT be published yet. Empty array = OK to publish. */
export function publishBlockers(body: string, s: SettingsLike, reviewedBy: string | null | undefined): string[] {
  const out: string[] = [];
  const ph = body.match(/\[\[[^\]]*\]\]/g);
  if (ph) out.push(`${ph.length} unfilled [[placeholder]] section${ph.length > 1 ? "s" : ""} still need professional wording.`);
  const used = COMPANY_TOKENS.filter((t) => body.includes(`{{${t}}}`));
  if (used.length && !s.detailsConfirmed) out.push("Uses company details that haven't been confirmed in Platform settings.");
  else for (const t of used) if (!s[t as keyof SettingsLike]) out.push(`Company detail “${t}” is empty in Platform settings.`);
  if (/\{\{(?!legalName|brandName|supportEmail|registeredAddress|grievanceOfficer|cin|gstin|fullRefundHours|latePartialRefundPercent|platformFeePercent|taxPercent|quoteValidityHours|providerMonthlyFee|providerAnnualFee)\w+\}\}/.test(body)) out.push("Contains an unknown {{token}}.");
  if (!reviewedBy || reviewedBy.trim().length < 3) out.push("Record who professionally reviewed this page (name and role) before publishing.");
  return out;
}
