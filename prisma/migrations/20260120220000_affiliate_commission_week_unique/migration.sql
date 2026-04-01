-- CreateIndex
CREATE UNIQUE INDEX "affiliate_commissions_marketerId_weekStartDate_weekEndDate_key" ON "affiliate_commissions"("marketerId", "weekStartDate", "weekEndDate");


