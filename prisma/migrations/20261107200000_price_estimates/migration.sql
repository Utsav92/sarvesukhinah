-- AlterTable
ALTER TABLE "PriceEstimate" ADD COLUMN     "component" TEXT NOT NULL DEFAULT 'PANDIT_FEE',
ADD COLUMN     "note" TEXT,
ADD COLUMN     "openEnded" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "unit" TEXT,
ADD COLUMN     "variant" TEXT NOT NULL DEFAULT '';

-- CreateIndex
CREATE UNIQUE INDEX "PriceEstimate_serviceId_component_variant_key" ON "PriceEstimate"("serviceId", "component", "variant");

