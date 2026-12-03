-- AlterTable
ALTER TABLE "CartItem" ADD COLUMN     "guestId" TEXT,
ALTER COLUMN "userId" DROP NOT NULL;

-- CreateIndex
CREATE INDEX "CartItem_guestId_idx" ON "CartItem"("guestId");

