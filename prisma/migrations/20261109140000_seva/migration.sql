-- AlterEnum
ALTER TYPE "LedgerType" ADD VALUE 'SEVA_COLLECTION';

-- CreateTable
CREATE TABLE "SevaCause" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "sort" INTEGER NOT NULL DEFAULT 0,
    "active" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "SevaCause_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SevaDonation" (
    "id" TEXT NOT NULL,
    "reference" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "causeId" TEXT NOT NULL,
    "amountPaise" INTEGER NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'INR',
    "chargeMinor" INTEGER NOT NULL,
    "fxRate" DOUBLE PRECISION,
    "gateway" TEXT NOT NULL,
    "externalId" TEXT NOT NULL,
    "gatewayPaymentId" TEXT,
    "idempotencyKey" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'CREATED',
    "donorName" TEXT,
    "anonymous" BOOLEAN NOT NULL DEFAULT false,
    "message" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "paidAt" TIMESTAMP(3),

    CONSTRAINT "SevaDonation_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "SevaCause_slug_key" ON "SevaCause"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "SevaDonation_reference_key" ON "SevaDonation"("reference");

-- CreateIndex
CREATE UNIQUE INDEX "SevaDonation_externalId_key" ON "SevaDonation"("externalId");

-- CreateIndex
CREATE UNIQUE INDEX "SevaDonation_idempotencyKey_key" ON "SevaDonation"("idempotencyKey");

-- AddForeignKey
ALTER TABLE "SevaDonation" ADD CONSTRAINT "SevaDonation_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SevaDonation" ADD CONSTRAINT "SevaDonation_causeId_fkey" FOREIGN KEY ("causeId") REFERENCES "SevaCause"("id") ON DELETE RESTRICT ON UPDATE CASCADE;


-- The programmes a contribution can support.
INSERT INTO "SevaCause" ("id","slug","title","summary","description","sort","active") VALUES
 ('seva_temple','temple-development','Temple development','Building and restoring temples and their shrines.','Support the construction, restoration and upkeep of temples, their sanctums and surrounding facilities, so that communities have a dignified place of worship.',1,true),
 ('seva_education','education','Education','Learning support for children and young people.','Support schooling, scholarships and learning materials for children and young people, including Sanskrit and Vedic studies.',2,true),
 ('seva_sculpture','deity-sculpture','Sculpting gods & goddesses','Traditional murti-making by skilled sculptors.','Support master sculptors and apprentices who carve and cast murtis of gods and goddesses in the traditional way, keeping the craft alive.',3,true),
 ('seva_art','sacred-art','Sacred art & heritage','Preserving traditional temple art and craft.','Support the preservation of traditional temple art: painting, carving, metalwork and textile traditions tied to worship.',4,true),
 ('seva_training','pandit-training','Training for pandits','Scholarships and training for the next generation of pandits.','Support training for young pandits in rituals, mantras and Sanskrit, so authentic traditions are carried forward.',5,true)
ON CONFLICT ("slug") DO NOTHING;
