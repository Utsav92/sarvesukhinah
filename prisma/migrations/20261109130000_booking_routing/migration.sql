-- AlterTable
ALTER TABLE "Booking" ADD COLUMN     "adminNote" TEXT,
ADD COLUMN     "routing" TEXT NOT NULL DEFAULT 'DIRECT';

