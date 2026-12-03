-- DropForeignKey
ALTER TABLE "Payment" DROP CONSTRAINT "Payment_bookingId_fkey";

-- DropForeignKey
ALTER TABLE "Refund" DROP CONSTRAINT "Refund_paymentId_fkey";

-- DropForeignKey
ALTER TABLE "SubscriptionPayment" DROP CONSTRAINT "SubscriptionPayment_providerId_fkey";

-- DropForeignKey
ALTER TABLE "SevaDonation" DROP CONSTRAINT "SevaDonation_userId_fkey";

-- DropForeignKey
ALTER TABLE "SevaDonation" DROP CONSTRAINT "SevaDonation_causeId_fkey";

-- AlterTable
ALTER TABLE "Booking" DROP COLUMN "balancePaidAt",
DROP COLUMN "balanceRequestedAt",
DROP COLUMN "tokenPaidAt";

-- DropTable
DROP TABLE "Payment";

-- DropTable
DROP TABLE "WebhookEvent";

-- DropTable
DROP TABLE "Refund";

-- DropTable
DROP TABLE "LedgerEntry";

-- DropTable
DROP TABLE "SubscriptionPayment";

-- DropTable
DROP TABLE "SevaDonation";

-- DropTable
DROP TABLE "SmsMessage";

-- DropEnum
DROP TYPE "PaymentStatus";

-- DropEnum
DROP TYPE "LedgerType";

