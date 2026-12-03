-- AlterTable
ALTER TABLE "CompanySettings" ADD COLUMN     "adminAlertName" TEXT,
ADD COLUMN     "adminAlertPhone" TEXT;

-- CreateTable
CREATE TABLE "SmsMessage" (
    "id" TEXT NOT NULL,
    "to" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "provider" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "error" TEXT,
    "dedupeKey" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SmsMessage_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "SmsMessage_dedupeKey_key" ON "SmsMessage"("dedupeKey");


-- The main admin, as given by the business owner.
UPDATE "CompanySettings" SET "adminAlertName" = 'Janak Pandya', "adminAlertPhone" = '+919223582858' WHERE "id" = 1;
