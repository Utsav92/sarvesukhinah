-- AlterTable
ALTER TABLE "CompanySettings" ADD COLUMN     "adminAlertEmail" TEXT;

UPDATE "CompanySettings" SET "adminAlertEmail" = 'admin@example.com' WHERE "id" = 1 AND "adminAlertEmail" IS NULL;
