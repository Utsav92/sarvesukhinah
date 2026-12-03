
-- AlterTable
ALTER TABLE "City" ADD COLUMN     "country" TEXT NOT NULL DEFAULT 'IN',
ADD COLUMN     "isOnline" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "CompanySettings" ADD COLUMN     "fxGbpPerInr" DOUBLE PRECISION NOT NULL DEFAULT 0.0093,
ADD COLUMN     "fxUsdPerInr" DOUBLE PRECISION NOT NULL DEFAULT 0.0118;

-- AlterTable
ALTER TABLE "Payment" ADD COLUMN     "chargeMinor" INTEGER,
ADD COLUMN     "fxRate" DOUBLE PRECISION;


-- Online "cities" for customers in the United States and United Kingdom (ceremony performed online by a pandit in India).
INSERT INTO "City" ("id","slug","name","state","active","country","isOnline") VALUES
 ('city_online_us','online-us','Online — United States','Online',true,'US',true),
 ('city_online_gb','online-gb','Online — United Kingdom','Online',true,'GB',true)
ON CONFLICT ("slug") DO NOTHING;
