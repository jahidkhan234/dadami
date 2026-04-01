-- Add PENDING_APPROVAL to AffiliateStatus enum (required for schema default).
-- User/PartnerApplication/AffiliateMarketer relation fields are Prisma-only; no new columns needed.
ALTER TYPE "AffiliateStatus" ADD VALUE IF NOT EXISTS 'PENDING_APPROVAL';
