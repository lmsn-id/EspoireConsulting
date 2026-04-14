ALTER TABLE `vouchers` MODIFY COLUMN `psikotesId` json NOT NULL;--> statement-breakpoint
ALTER TABLE `vouchers` MODIFY COLUMN `status` json NOT NULL;--> statement-breakpoint
ALTER TABLE `vouchers` DROP COLUMN `name`;