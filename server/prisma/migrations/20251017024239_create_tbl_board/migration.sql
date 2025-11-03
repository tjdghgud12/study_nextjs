-- CreateTable
CREATE TABLE `tbl_board` (
    `No` INTEGER NOT NULL AUTO_INCREMENT,
    `title` VARCHAR(200) NULL,
    `content` VARCHAR(4000) NULL,
    `create_id` VARCHAR(100) NULL,
    `create_date` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `update_id` VARCHAR(100) NULL,
    `update_date` DATETIME(3) NULL,
    `delete_date` DATETIME(3) NULL,

    INDEX `tbl_board_title_IDX`(`title`),
    PRIMARY KEY (`No`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
