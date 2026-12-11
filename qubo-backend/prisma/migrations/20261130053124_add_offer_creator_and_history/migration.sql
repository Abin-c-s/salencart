/*
  Warnings:

  - Added the required column `createdById` to the `Offer` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE `Offer` ADD COLUMN `createdById` INTEGER NOT NULL,
    ADD COLUMN `parentOfferId` INTEGER NULL;

-- AddForeignKey
ALTER TABLE `Offer` ADD CONSTRAINT `Offer_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Offer` ADD CONSTRAINT `Offer_parentOfferId_fkey` FOREIGN KEY (`parentOfferId`) REFERENCES `Offer`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
