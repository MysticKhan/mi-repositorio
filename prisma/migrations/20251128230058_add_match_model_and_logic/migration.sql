/*
  Warnings:

  - You are about to drop the column `eventId` on the `individual_results` table. All the data in the column will be lost.
  - You are about to drop the `_eventparticipants` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `fixture_events` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `match_results` table. If the table is not empty, all the data it contains will be lost.
  - Added the required column `matchId` to the `individual_results` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE `_eventparticipants` DROP FOREIGN KEY `_EventParticipants_A_fkey`;

-- DropForeignKey
ALTER TABLE `_eventparticipants` DROP FOREIGN KEY `_EventParticipants_B_fkey`;

-- DropForeignKey
ALTER TABLE `fixture_events` DROP FOREIGN KEY `fixture_events_sportId_fkey`;

-- DropForeignKey
ALTER TABLE `individual_results` DROP FOREIGN KEY `individual_results_eventId_fkey`;

-- DropForeignKey
ALTER TABLE `match_results` DROP FOREIGN KEY `match_results_eventId_fkey`;

-- DropForeignKey
ALTER TABLE `match_results` DROP FOREIGN KEY `match_results_localTeamId_fkey`;

-- DropForeignKey
ALTER TABLE `match_results` DROP FOREIGN KEY `match_results_visitorTeamId_fkey`;

-- AlterTable
ALTER TABLE `individual_results` DROP COLUMN `eventId`,
    ADD COLUMN `matchId` VARCHAR(191) NOT NULL;

-- AlterTable
ALTER TABLE `users` MODIFY `role` ENUM('ADMIN', 'USER', 'SUPER_ADMIN', 'ORGANIZER') NOT NULL DEFAULT 'USER';

-- DropTable
DROP TABLE `_eventparticipants`;

-- DropTable
DROP TABLE `fixture_events`;

-- DropTable
DROP TABLE `match_results`;

-- CreateTable
CREATE TABLE `matches` (
    `id` VARCHAR(191) NOT NULL,
    `sportId` VARCHAR(191) NOT NULL,
    `date` DATETIME(3) NOT NULL,
    `location` VARCHAR(191) NULL,
    `groupName` VARCHAR(191) NULL,
    `stage` ENUM('GROUP_STAGE', 'REPECHAJE', 'SEMI_FINAL', 'THIRD_PLACE', 'FINAL') NOT NULL DEFAULT 'GROUP_STAGE',
    `status` ENUM('PENDING', 'SCHEDULED', 'LIVE', 'FINISHED', 'CANCELLED') NOT NULL DEFAULT 'PENDING',
    `homeTeamId` VARCHAR(191) NULL,
    `visitorTeamId` VARCHAR(191) NULL,
    `homeScore` INTEGER NULL,
    `visitorScore` INTEGER NULL,
    `isWalkover` BOOLEAN NOT NULL DEFAULT false,
    `winnerGoesToMatchId` VARCHAR(191) NULL,
    `winnerGoesToSlot` VARCHAR(191) NULL,
    `loserGoesToMatchId` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `general_score_logs` (
    `id` VARCHAR(191) NOT NULL,
    `organizationId` VARCHAR(191) NOT NULL,
    `points` INTEGER NOT NULL,
    `reason` VARCHAR(191) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `matches` ADD CONSTRAINT `matches_sportId_fkey` FOREIGN KEY (`sportId`) REFERENCES `sports`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `matches` ADD CONSTRAINT `matches_homeTeamId_fkey` FOREIGN KEY (`homeTeamId`) REFERENCES `organizations`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `matches` ADD CONSTRAINT `matches_visitorTeamId_fkey` FOREIGN KEY (`visitorTeamId`) REFERENCES `organizations`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `matches` ADD CONSTRAINT `matches_winnerGoesToMatchId_fkey` FOREIGN KEY (`winnerGoesToMatchId`) REFERENCES `matches`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `matches` ADD CONSTRAINT `matches_loserGoesToMatchId_fkey` FOREIGN KEY (`loserGoesToMatchId`) REFERENCES `matches`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `individual_results` ADD CONSTRAINT `individual_results_matchId_fkey` FOREIGN KEY (`matchId`) REFERENCES `matches`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `general_score_logs` ADD CONSTRAINT `general_score_logs_organizationId_fkey` FOREIGN KEY (`organizationId`) REFERENCES `organizations`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
