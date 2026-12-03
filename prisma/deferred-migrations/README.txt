Migrations parked here are NOT applied by `prisma migrate deploy`.

20261119150000_simple_booking_no_payments drops the old payment tables (Payment, Refund, WebhookEvent,
LedgerEntry, SubscriptionPayment, SevaDonation, SmsMessage) and three Booking columns. It was held back so production
keeps its payment records. To apply it later, export what you need, then move the folder back into prisma/migrations.
