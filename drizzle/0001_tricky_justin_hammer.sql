ALTER TABLE `vouchers` ADD `category` varchar(191) NOT NULL;--> statement-breakpoint
ALTER TABLE `vouchers` ADD `timeline` varchar(191) NOT NULL;--> statement-breakpoint
ALTER TABLE `vouchers` DROP COLUMN `discount`;