-- AlterTable
ALTER TABLE "CustomDesignRequest" ADD COLUMN     "advanceAmount" DECIMAL(10,2),
ADD COLUMN     "quoteStatus" TEXT NOT NULL DEFAULT 'NOT_SENT',
ADD COLUMN     "quotedPrice" DECIMAL(10,2);
