-- AlterTable
ALTER TABLE "turnover_ledger" ADD COLUMN     "eventId" TEXT;

-- AlterTable
ALTER TABLE "turnover_requirements" ADD COLUMN     "distinctEventIds" JSONB NOT NULL DEFAULT '[]',
ADD COLUMN     "distinctEventsCount" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "minDistinctEvents" INTEGER NOT NULL DEFAULT 4;

-- CreateIndex
CREATE INDEX "turnover_ledger_eventId_idx" ON "turnover_ledger"("eventId");
