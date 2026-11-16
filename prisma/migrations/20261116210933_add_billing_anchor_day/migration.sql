/*
  Warnings:

  - Added the required column `billingAnchorDay` to the `Subscription` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Subscription"
    ADD COLUMN "billingAnchorDay" INTEGER;
UPDATE "Subscription"
SET "billingAnchorDay" = EXTRACT(DAY FROM
                                 "nextBilling")::int;
ALTER TABLE "Subscription"
    ALTER COLUMN "billingAnchorDay" SET NOT NULL;
