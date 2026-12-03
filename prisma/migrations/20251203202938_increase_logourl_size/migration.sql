/*
  Warnings:

  - You are about to drop the column `athleteName` on the `individual_results` table. All the data in the column will be lost.
  - You are about to drop the column `matchId` on the `individual_results` table. All the data in the column will be lost.
  - You are about to drop the column `organizationId` on the `individual_results` table. All the data in the column will be lost.
  - You are about to drop the column `pointsAwarded` on the `individual_results` table. All the data in the column will be lost.
  - You are about to drop the column `position` on the `individual_results` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[sportId,gender]` on the table `individual_results` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `sportId` to the `individual_results` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE `individual_results` DROP FOREIGN KEY `individual_results_matchId_fkey`;

-- DropForeignKey
ALTER TABLE `individual_results` DROP FOREIGN KEY `individual_results_organizationId_fkey`;

-- AlterTable
ALTER TABLE `individual_results` DROP COLUMN `athleteName`,
    DROP COLUMN `matchId`,
    DROP COLUMN `organizationId`,
    DROP COLUMN `pointsAwarded`,
    DROP COLUMN `position`,
    ADD COLUMN `bronzeAthleteName` VARCHAR(191) NULL,
    ADD COLUMN `bronzeOrganizationId` VARCHAR(191) NULL,
    ADD COLUMN `eventName` VARCHAR(191) NULL,
    ADD COLUMN `gender` ENUM('MALE', 'FEMALE', 'MIXED') NOT NULL DEFAULT 'MIXED',
    ADD COLUMN `goldAthleteName` VARCHAR(191) NULL,
    ADD COLUMN `goldOrganizationId` VARCHAR(191) NULL,
    ADD COLUMN `silverAthleteName` VARCHAR(191) NULL,
    ADD COLUMN `silverOrganizationId` VARCHAR(191) NULL,
    ADD COLUMN `sportId` VARCHAR(191) NOT NULL;

-- AlterTable
ALTER TABLE `organizations` MODIFY `logoUrl` TEXT NULL;

-- CreateTable
CREATE TABLE `system_settings` (
    `id` VARCHAR(191) NOT NULL,
    `key` VARCHAR(191) NOT NULL,
    `value` VARCHAR(191) NOT NULL,
    `updatedAt` DATETIME(3) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `system_settings_key_key`(`key`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateIndex
CREATE UNIQUE INDEX `individual_results_sportId_gender_key` ON `individual_results`(`sportId`, `gender`);

-- AddForeignKey
ALTER TABLE `individual_results` ADD CONSTRAINT `individual_results_sportId_fkey` FOREIGN KEY (`sportId`) REFERENCES `sports`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `individual_results` ADD CONSTRAINT `individual_results_goldOrganizationId_fkey` FOREIGN KEY (`goldOrganizationId`) REFERENCES `organizations`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `individual_results` ADD CONSTRAINT `individual_results_silverOrganizationId_fkey` FOREIGN KEY (`silverOrganizationId`) REFERENCES `organizations`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `individual_results` ADD CONSTRAINT `individual_results_bronzeOrganizationId_fkey` FOREIGN KEY (`bronzeOrganizationId`) REFERENCES `organizations`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
