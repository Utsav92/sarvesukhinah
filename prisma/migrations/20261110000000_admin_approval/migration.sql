-- DropForeignKey
ALTER TABLE "Quote" DROP CONSTRAINT "Quote_providerId_fkey";

-- AlterTable
ALTER TABLE "Booking" ADD COLUMN     "adminApprovedAt" TIMESTAMP(3),
ADD COLUMN     "adminApprovedById" TEXT;

-- AlterTable
ALTER TABLE "Quote" ALTER COLUMN "providerId" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "Quote" ADD CONSTRAINT "Quote_providerId_fkey" FOREIGN KEY ("providerId") REFERENCES "ProviderProfile"("id") ON DELETE SET NULL ON UPDATE CASCADE;

