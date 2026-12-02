-- AlterTable
ALTER TABLE "CustomDesignRequest" ADD COLUMN     "balancePaymentDate" TIMESTAMP(3),
ADD COLUMN     "paidBalance" DECIMAL(10,2);
