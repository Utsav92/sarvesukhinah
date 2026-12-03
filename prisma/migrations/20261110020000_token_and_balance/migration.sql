-- AlterTable
ALTER TABLE "Booking" ADD COLUMN     "balancePaidAt" TIMESTAMP(3),
ADD COLUMN     "balanceRequestedAt" TIMESTAMP(3),
ADD COLUMN     "tokenPaidAt" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "Payment" ADD COLUMN     "kind" TEXT NOT NULL DEFAULT 'FULL';

