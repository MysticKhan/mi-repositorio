-- ============================================
-- System Settings Table for Podium Control
-- ============================================
-- Run this SQL script manually in your MySQL database
CREATE TABLE IF NOT EXISTS SystemSettings (
    id VARCHAR(191) PRIMARY KEY DEFAULT 'default',
    showBrackets BOOLEAN NOT NULL DEFAULT FALSE,
    showGeneralPodium BOOLEAN NOT NULL DEFAULT FALSE,
    createdAt DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    updatedAt DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;
-- Insert default record
INSERT INTO SystemSettings (id, showBrackets, showGeneralPodium)
VALUES ('default', FALSE, FALSE) ON DUPLICATE KEY
UPDATE id = id;