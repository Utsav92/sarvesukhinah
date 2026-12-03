-- AlterTable
ALTER TABLE "CompanySettings" ALTER COLUMN "brandName" SET DEFAULT 'SarveSukhinah';

UPDATE "CompanySettings" SET "brandName" = 'SarveSukhinah' WHERE "brandName" IN ('PanditSeva', 'Sarve Sukhinah');
