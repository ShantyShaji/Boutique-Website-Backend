-- AlterTable
ALTER TABLE "CustomDesignRequest" ADD COLUMN     "productionNotes" TEXT,
ADD COLUMN     "productionStatus" TEXT NOT NULL DEFAULT 'NOT_STARTED';
