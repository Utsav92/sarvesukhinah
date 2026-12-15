# Operations and admin manual

## Daily
- **Admin → Provider verification** (`/admin/providers`): review new pandits; open each document (views are logged); Approve or Request changes. A "Verified" badge appears only after approval.
- **Admin → Bookings** (`/admin/bookings`): filter by status; open a booking for timeline, quote, payments, refunds, ledger.
- **Admin → Payments** (`/admin/payments`): check **Reconciliation** is empty. Anything listed needs a human: e.g. a payment succeeded but the booking isn't confirmed and no refund exists.
- The expiry job (`/api/cron/expire`, every 5 min) releases held slots from unanswered requests/unpaid quotes.

## Content
- **Service catalogue** (`/admin/catalogue`): write real descriptions; a service can be published only with a real summary (60+ chars). Only published services appear on the site and to the assistant.
- **Assistant knowledge base** (`/admin/knowledge`): add verified FAQ/how-it-works articles; only *published* ones are retrievable. Add regional-script names as service aliases to help non-English questions.
- **Images** (`/admin/images`): generate, review, approve/reject. Pages show only approved images. Never present generated people as real pandits.
- **Legal pages** (`/admin/legal`): templates for a lawyer; see LEGAL_REVIEW.md.

## Pandit subscriptions
- **Plans:** ₹1,000 per month or ₹12,000 per year (Admin → Platform settings → *Pandit subscription*; tax follows the tax setting). Shown publicly on the home page and in the Provider Terms.
- **Registering:** a pandit can create an account and fill in their profile for free, but must have an **active plan to submit for review**, and an admin **cannot approve** a pandit who hasn't paid (Admin → Provider verification).
- **Paying:** Provider → Subscription. Payments use the same gateway as bookings (mock now, Stripe/Razorpay once keys are added) and are activated **only by a verified webhook**. Renewing early adds time on top of what's left. Each payment books `SUBSCRIPTION_FEE` (and tax) in the ledger, shown as *Pandit subscriptions* on Admin → Payments.
- **Lapse:** when a plan ends, the scheduled job (`/api/cron/expire`) moves the pandit to *suspended (subscription)*: hidden from the public site, bookings and the assistant, blocked from approving new requests or publishing availability, but still able to see and complete **bookings already confirmed**. Paying again restores them. A pandit suspended by an admin is **never** restored by paying (and can't pay).
- **Reminders:** one in-app + email reminder in the final 7 days.
- **Admin:** Admin → Pandit subscriptions lists status, plan, paid-until and totals, and can grant 1–12 complimentary months (reason required, audit-logged), e.g. for launch offers.
- **Not built:** automatic monthly debit (needs Stripe Subscriptions / Razorpay Subscriptions + mandate handling), refunds of subscription payments (use the gateway dashboard), GST invoices/receipts, proration, upgrade/downgrade between plans.

## Booking workflow (date/time approval, cart, Excel)
1. **Customer** opens any ceremony → *Request a booking* → city → either (a) picks a published slot of a verified pandit (instantly held), or (b) proposes a **date and time**, optionally naming a preferred pandit, then *Send my request* or **Add to cart**.
2. **Cart** (`/cart`): up to 25 ceremonies on different dates, cities, venues and pandits, up to 18 months ahead. *Submit* creates one request per item, all tagged with one order reference (ORD-…). Items that fail validation stay in the cart with the reason. Each request is quoted and paid on its own.
3. **Routing:** a request that names a pandit goes straight to that pandit. Otherwise it appears in **Admin → Booking requests to assign**; assigning only routes it, it reserves nothing.
4. **Pandit approval:** the pandit sees *Awaiting your approval* (`/provider/bookings`), picks a duration, and **approves** or **declines** the date/time. Only approval reserves the time, and it is **refused if it overlaps another ceremony** of theirs or leaves less than the configured gap (Admin → Platform settings, default 60 min). The quote form appears only after approval.
5. **Quote → customer accepts → pays → confirmed**, as before. Requests nobody acts on expire after 7 days.
6. **Excel sheet** (`/provider/sheet`, button on the pandit's Bookings page): built live from the database each time. Sheets: *Info*, *Requests to approve* (with overlap warnings and APPROVE/DECLINE dropdowns), *Schedule* (customer phone appears only after payment), *Overlaps*. The pandit can fill in the Decision column and **upload it back**; decisions go through the same rules as the website (ownership and overlap checks), only for that pandit's own requests, and each row reports its outcome. Files: .xlsx only, 2 MB, 1000 rows.
7. Notifications: pandits get an in-app notification for every new request/assignment; customers for approval, quotes and declines. (Email is not wired yet.)

## Indicative price catalogue
The owner-supplied 2026 table (`prisma/price-catalogue.ts`) is imported by `npx tsx scripts/import-prices.mts` (also run by `prisma db seed`). It is idempotent.
- Prices are **unverified planning estimates** (pandit dakshina only). Samagri is a separate, illustrative budget. They are never added together and are **never chargeable**: customers only pay an accepted pandit quote (a test asserts no charging code reads the estimate table).
- Ceremonies in the table that weren't in the catalogue were created as **DRAFT** with the placeholder description. Priced drafts show as cards ("Details coming soon", no link); they get a detail page only after you publish real copy in Admin → Service catalogue.
- Rows mapped to an existing service use variants (e.g. Vehicle Puja: Car / Bike; Griha Pravesh: Simple / With Havan and Shanti).
- To change a figure, edit `price-catalogue.ts` and re-run the import (an admin editor for estimates is not built yet).
- Not mapped: "Small daily puja" samagri (no matching ceremony). Possible near-duplicates in the draft catalogue (e.g. Ganapati Homam / Ganapati Havan) still need a human dedupe.

## Settings (`/admin/settings`)
Platform fee, tax rate, hold/quote/payment windows, refund policy, company details. Fee/tax changes apply to quotes sent afterwards. **These are business and tax decisions: confirm with your accountant and lawyer; the refund settings must match the published Cancellation Policy.** Company details are shown in the footer only after you tick "confirmed".

## Refunds
- Automatic: late/duplicate payments; provider cancellations (full); customer cancellations per policy.
- Manual: Admin → Payments → Refund (amount ≤ remaining, reason required; audit-logged).

## Payouts
There is **no automated payout**. Provider earnings pages show amounts owed. Settle manually until a gateway payout capability is approved and built.

## Incidents
1. Stop the bleeding (roll back the deploy; see DEPLOYMENT.md).
2. Run reconciliation; compare with the payment gateway dashboard.
3. Review `AuditLog` for sensitive actions.

## Customers in the United States and United Kingdom (online ceremonies, USD/GBP)
- A visitor picks **IN / US / GB** with the switch in the header (default from the hosting edge's country header if present, else India). The choice is a cookie.
- **Prices stay the same; only the currency changes.** Catalogue prices are held in INR and shown converted. Set the real exchange rates in **Admin → Settings → Currency conversion** (₹ per US$1 and ₹ per £1). The defaults are placeholders: set them before launch and keep them current.
- US/UK customers book the **"Online — United States / United Kingdom"** option (a virtual city). They give video-call details instead of a venue. Pandits opt in by adding those online areas to their profile; requests are then matched like any other city. Times are entered in IST.
- At checkout the INR amount is converted, **the rate is locked on that payment**, and the customer is charged in USD/GBP. The ledger and pandit payouts stay in INR. Refunds are made in the charged currency in proportion. USD/GBP payments go through **Stripe** (Razorpay here is INR-only).
- Not built: automatic rate feeds, time-zone conversion in the booking form, tax rules for cross-border sales.

## How requests reach pandits
1. **Location match.** A request with no chosen pandit goes straight to a verified pandit who serves that city, offers the ceremony and has no overlapping/too-close ceremony (ties: fewest upcoming bookings). The pandit and customer are notified.
2. **No pandit available** (none in the city, or all busy then): it goes to **Admin → Booking requests to assign**, with an in-app alert to admins. The list shows pandits from that city first (flagged BUSY if clashing), then pandits from other cities/regions, with their **phone numbers**. Assign one, add an optional note, then **inform the pandit directly** (they also get an in-app notice that says it is outside their usual area).
3. Pandits must give a **mobile number** when they register (and it's required to submit for review); admins see it on the provider page and in the assignment list.

## Tracking & analysis sheet (self-updating)
Admin → Bookings → *Download tracking & analysis sheet* (also at `/admin/sheet`). One workbook: Summary, All bookings, Needs a pandit, Overlaps, Customers, Pandits & membership, Membership payments, Seva, Activity log (sign-ups, sign-ins), Analysis (monthly sign-ups/bookings/revenue, top ceremonies, cities). Each download is built from live data. A stored copy (`reports/panditseva-tracking.xlsx` in the storage bucket) is also refreshed automatically within seconds of every sign-up, sign-in, booking, payment and membership payment. Pandits have their own live sheet on their Bookings page.

## Charity & Seva
- Public page **/seva** with five causes (temple development, education, sculpting gods & goddesses, sacred art, training for pandits). Limits: **₹5,000–₹1,00,000** in India; **1,000–1,000,000** in US dollars or pounds (these are separate figures, not conversions of each other).
- Paid through the same gateway/webhook path as bookings (Stripe for USD/GBP). A contribution counts **only after a verified webhook** with the exact amount and currency; the ledger records `SEVA_COLLECTION` in INR. Admin → Seva contributions shows totals by cause and currency and can hide a cause.
- **Do not turn this on publicly before legal review**: see `docs/LEGAL_REVIEW.md` (who receives the money, tax status, foreign contributions).
