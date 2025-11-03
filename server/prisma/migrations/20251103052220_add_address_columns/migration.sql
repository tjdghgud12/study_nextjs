-- AlterTable
ALTER TABLE `tbl_user` ADD COLUMN `address` VARCHAR(500) NULL,
    ADD COLUMN `address_detailed` VARCHAR(500) NULL,
    ADD COLUMN `address_postcode` VARCHAR(8) NULL;
