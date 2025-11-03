CREATE TABLE `tbl_user` (
    `user_no` INTEGER NOT NULL AUTO_INCREMENT,
    `user_id` VARCHAR(100) NOT NULL,
    `user_password` VARCHAR(256) NOT NULL,
    `user_name` VARCHAR(50) NULL,
    `user_phone` VARCHAR(256) NULL,
    `user_email` VARCHAR(256) NULL,
    `user_photo` VARCHAR(256) NULL,
    `user_license` VARCHAR(256) NULL,
    `create_id` VARCHAR(100) NULL,
    `create_date` DATETIME(0) NULL DEFAULT CURRENT_TIMESTAMP(0),
    `update_id` VARCHAR(100) NULL,
    `update_date` DATETIME(0) NULL,
    `delete_date` DATETIME(0) NULL,
    UNIQUE INDEX `tbl_user_unique`(`user_id`),
    INDEX `tbl_user_user_email_IDX`(`user_email`),
    INDEX `tbl_user_user_id_IDX`(`user_id`),
    INDEX `tbl_user_user_name_IDX`(`user_name`),
    INDEX `tbl_user_user_phone_IDX`(`user_phone`),
    PRIMARY KEY (`user_no`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE TABLE `tbl_user_auth` (
    `auth_no` INTEGER NOT NULL AUTO_INCREMENT,
    `user_id` VARCHAR(100) NOT NULL,
    `auth_role` VARCHAR(50) NOT NULL,
    `user_confirm_yn` VARCHAR(10) NULL DEFAULT 'N',
    `create_id` VARCHAR(100) NULL,
    `create_date` DATETIME(0) NULL DEFAULT CURRENT_TIMESTAMP(0),
    `update_id` VARCHAR(100) NULL,
    `update_date` DATETIME(0) NULL,
    `delete_date` DATETIME(0) NULL,
    UNIQUE INDEX `tbl_user_auth_unique`(`user_id`),
    INDEX `tbl_user_auth_auth_role_IDX`(`auth_role`),
    INDEX `tbl_user_auth_user_no_IDX`(`user_id`),
    PRIMARY KEY (`auth_no`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
ALTER TABLE `tbl_user_auth` ADD CONSTRAINT `tbl_user_auth_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `tbl_user`(`user_id`) ON DELETE RESTRICT ON UPDATE CASCADE;
