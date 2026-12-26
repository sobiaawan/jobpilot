-- AlterTable
ALTER TABLE "Application" ADD COLUMN     "isAppliedAtAutomatic" BOOLEAN NOT NULL DEFAULT false,
ALTER COLUMN "appliedAt" SET DATA TYPE DATE;

