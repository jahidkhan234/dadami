-- AlterTable
ALTER TABLE "affiliate_marketers" ADD COLUMN     "referredByMarketerId" TEXT;

-- CreateIndex
CREATE INDEX "affiliate_marketers_referredByMarketerId_idx" ON "affiliate_marketers"("referredByMarketerId");

-- AddForeignKey
ALTER TABLE "affiliate_marketers" ADD CONSTRAINT "affiliate_marketers_referredByMarketerId_fkey" FOREIGN KEY ("referredByMarketerId") REFERENCES "affiliate_marketers"("id") ON DELETE SET NULL ON UPDATE CASCADE;
