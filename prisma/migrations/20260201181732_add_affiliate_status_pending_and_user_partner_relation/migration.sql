/*
  Warnings:

  - You are about to drop the column `totalBetLoss` on the `affiliate_commissions` table. All the data in the column will be lost.
  - You are about to drop the column `totalEarnings` on the `affiliate_marketers` table. All the data in the column will be lost.
  - You are about to drop the column `weeklyEarnings` on the `affiliate_marketers` table. All the data in the column will be lost.
  - Added the required column `totalNetLoss` to the `affiliate_commissions` table without a default value. This is not possible if the table is not empty.
  - Changed the type of `paymentMethod` on the `affiliate_withdrawal_requests` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- DropIndex
DROP INDEX "public"."affiliate_commissions_status_idx";

-- AlterTable
ALTER TABLE "affiliate_commissions" DROP COLUMN "totalBetLoss",
ADD COLUMN     "totalNetLoss" DECIMAL(12,2) NOT NULL;

-- AlterTable
ALTER TABLE "affiliate_marketers" DROP COLUMN "totalEarnings",
DROP COLUMN "weeklyEarnings",
ADD COLUMN     "applicantUserId" TEXT,
ADD COLUMN     "partnerApplicationId" TEXT,
ADD COLUMN     "socialLinks" JSONB,
ALTER COLUMN "commissionPercentage" SET DEFAULT 25,
ALTER COLUMN "status" SET DEFAULT 'PENDING_APPROVAL';

-- AlterTable
ALTER TABLE "affiliate_referrals" ADD COLUMN     "source" TEXT;

-- AlterTable
ALTER TABLE "affiliate_withdrawal_requests" DROP COLUMN "paymentMethod",
ADD COLUMN     "paymentMethod" "Channel" NOT NULL,
ALTER COLUMN "accountName" DROP NOT NULL;

-- AlterTable
ALTER TABLE "partner_applications" ADD COLUMN     "applicantUserId" TEXT,
ALTER COLUMN "fullName" DROP NOT NULL,
ALTER COLUMN "email" DROP NOT NULL,
ALTER COLUMN "phone" DROP NOT NULL,
ALTER COLUMN "trafficSource" DROP NOT NULL;

-- CreateTable
CREATE TABLE "affiliate_daily_stats" (
    "id" TEXT NOT NULL,
    "marketerId" TEXT NOT NULL,
    "statDate" TIMESTAMP(3) NOT NULL,
    "totalNetLoss" DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    "commission" DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    "processedAt" TIMESTAMP(3),
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "affiliate_daily_stats_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "affiliate_daily_stats_marketerId_statDate_idx" ON "affiliate_daily_stats"("marketerId", "statDate");

-- CreateIndex
CREATE UNIQUE INDEX "affiliate_daily_stats_marketerId_statDate_key" ON "affiliate_daily_stats"("marketerId", "statDate");

-- AddForeignKey
ALTER TABLE "partner_applications" ADD CONSTRAINT "partner_applications_applicantUserId_fkey" FOREIGN KEY ("applicantUserId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "affiliate_marketers" ADD CONSTRAINT "affiliate_marketers_applicantUserId_fkey" FOREIGN KEY ("applicantUserId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "affiliate_marketers" ADD CONSTRAINT "affiliate_marketers_partnerApplicationId_fkey" FOREIGN KEY ("partnerApplicationId") REFERENCES "partner_applications"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "affiliate_daily_stats" ADD CONSTRAINT "affiliate_daily_stats_marketerId_fkey" FOREIGN KEY ("marketerId") REFERENCES "affiliate_marketers"("id") ON DELETE CASCADE ON UPDATE CASCADE;
