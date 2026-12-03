-- AlterTable
ALTER TABLE "CompanySettings" ALTER COLUMN "brandName" SET DEFAULT 'Sarve Sukhinah';

UPDATE "CompanySettings" SET "brandName" = 'Sarve Sukhinah' WHERE "brandName" = 'PanditSeva';
