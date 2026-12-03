ALTER TABLE "CompanySettings" ALTER COLUMN "legalName" SET DEFAULT 'Sarve Sukhinah BeHappy Private Limited';
UPDATE "CompanySettings" SET "legalName" = 'Sarve Sukhinah BeHappy Private Limited' WHERE "legalName" = 'Serve Sukhina BeHappy Private Limited';
