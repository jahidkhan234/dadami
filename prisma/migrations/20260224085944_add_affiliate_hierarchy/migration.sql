/*
  Warnings:

  - A unique constraint covering the columns `[tlCode]` on the table `affiliate_marketers` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateEnum
CREATE TYPE "AffiliateType" AS ENUM ('TL', 'MANAGER', 'AFFILIATE');

-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "UserRole" ADD VALUE 'AFFILIATE_TL';
ALTER TYPE "UserRole" ADD VALUE 'AFFILIATE_MANAGER';
ALTER TYPE "UserRole" ADD VALUE 'AFFILIATE';

-- AlterTable
ALTER TABLE "affiliate_marketers" ADD COLUMN     "affiliateType" "AffiliateType" NOT NULL DEFAULT 'AFFILIATE',
ADD COLUMN     "parentId" TEXT,
ADD COLUMN     "promoCodeActive" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "referralLinkActive" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "teamCommissionPct" INTEGER,
ADD COLUMN     "tlCode" TEXT,
ADD COLUMN     "tlId" TEXT,
ADD COLUMN     "withdrawalEnabled" BOOLEAN NOT NULL DEFAULT true;

-- CreateTable
CREATE TABLE "affiliate_manager_applications" (
    "id" TEXT NOT NULL,
    "applicantUserId" TEXT,
    "fullName" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT,
    "website" TEXT,
    "trafficSource" TEXT,
    "experience" TEXT,
    "teamSize" INTEGER,
    "message" TEXT,
    "tlCode" TEXT,
    "assignedTlId" TEXT,
    "status" "PartnerApplicationStatus" NOT NULL DEFAULT 'PENDING',
    "appliedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "reviewedAt" TIMESTAMP(3),
    "reviewedBy" TEXT,
    "rejectionReason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "affiliate_manager_applications_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "affiliate_applications" (
    "id" TEXT NOT NULL,
    "applicantUserId" TEXT,
    "fullName" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT,
    "socialLinks" JSONB,
    "trafficSource" TEXT,
    "message" TEXT,
    "parentCode" TEXT,
    "assignedParentId" TEXT,
    "status" "PartnerApplicationStatus" NOT NULL DEFAULT 'PENDING',
    "appliedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "reviewedAt" TIMESTAMP(3),
    "reviewedBy" TEXT,
    "rejectionReason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "affiliate_applications_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "affiliate_manager_applications_status_idx" ON "affiliate_manager_applications"("status");

-- CreateIndex
CREATE INDEX "affiliate_manager_applications_email_idx" ON "affiliate_manager_applications"("email");

-- CreateIndex
CREATE INDEX "affiliate_manager_applications_tlCode_idx" ON "affiliate_manager_applications"("tlCode");

-- CreateIndex
CREATE INDEX "affiliate_applications_status_idx" ON "affiliate_applications"("status");

-- CreateIndex
CREATE INDEX "affiliate_applications_email_idx" ON "affiliate_applications"("email");

-- CreateIndex
CREATE INDEX "affiliate_applications_parentCode_idx" ON "affiliate_applications"("parentCode");

-- CreateIndex
CREATE UNIQUE INDEX "affiliate_marketers_tlCode_key" ON "affiliate_marketers"("tlCode");

-- CreateIndex
CREATE INDEX "affiliate_marketers_tlCode_idx" ON "affiliate_marketers"("tlCode");

-- CreateIndex
CREATE INDEX "affiliate_marketers_affiliateType_idx" ON "affiliate_marketers"("affiliateType");

-- CreateIndex
CREATE INDEX "affiliate_marketers_parentId_idx" ON "affiliate_marketers"("parentId");

-- CreateIndex
CREATE INDEX "affiliate_marketers_tlId_idx" ON "affiliate_marketers"("tlId");

-- AddForeignKey
ALTER TABLE "affiliate_manager_applications" ADD CONSTRAINT "affiliate_manager_applications_applicantUserId_fkey" FOREIGN KEY ("applicantUserId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "affiliate_manager_applications" ADD CONSTRAINT "affiliate_manager_applications_assignedTlId_fkey" FOREIGN KEY ("assignedTlId") REFERENCES "affiliate_marketers"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "affiliate_applications" ADD CONSTRAINT "affiliate_applications_applicantUserId_fkey" FOREIGN KEY ("applicantUserId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "affiliate_applications" ADD CONSTRAINT "affiliate_applications_assignedParentId_fkey" FOREIGN KEY ("assignedParentId") REFERENCES "affiliate_marketers"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "affiliate_marketers" ADD CONSTRAINT "affiliate_marketers_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES "affiliate_marketers"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "affiliate_marketers" ADD CONSTRAINT "affiliate_marketers_tlId_fkey" FOREIGN KEY ("tlId") REFERENCES "affiliate_marketers"("id") ON DELETE SET NULL ON UPDATE CASCADE;
