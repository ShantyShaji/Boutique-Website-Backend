-- AlterTable
ALTER TABLE "CustomDesignRequest" ADD COLUMN     "paidAdvance" DECIMAL(10,2),
ADD COLUMN     "paymentDate" TIMESTAMP(3),
ADD COLUMN     "paymentStatus" TEXT NOT NULL DEFAULT 'PENDING';
