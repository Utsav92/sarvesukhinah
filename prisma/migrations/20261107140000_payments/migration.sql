-- AlterEnum
ALTER TYPE "LedgerType" ADD VALUE 'TAX_PAYABLE';

-- AlterTable
ALTER TABLE "CompanySettings" ADD COLUMN     "fullRefundHours" INTEGER NOT NULL DEFAULT 48,
ADD COLUMN     "latePartialRefundBps" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "Payment" ADD COLUMN     "gatewayPaymentId" TEXT;

-- AlterTable
ALTER TABLE "Refund" ADD COLUMN     "idempotencyKey" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "Refund_idempotencyKey_key" ON "Refund"("idempotencyKey");

