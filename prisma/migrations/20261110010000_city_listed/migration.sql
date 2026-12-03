-- AlterTable
ALTER TABLE "City" ADD COLUMN     "listed" BOOLEAN NOT NULL DEFAULT false;


-- The cities that exist today are the featured ones.
UPDATE "City" SET "listed" = true WHERE "isOnline" = false;
