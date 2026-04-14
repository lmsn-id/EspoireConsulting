CREATE TABLE `intelligenzstrukturtest_results` (
	`id` varchar(191) NOT NULL,
	`user_id` varchar(255),
	`session_id` varchar(255) NOT NULL,
	`psikotes_id` varchar(255) NOT NULL,
	`answers` json NOT NULL,
	`started_at` timestamp NOT NULL DEFAULT (now()),
	`completed_at` timestamp,
	`time_spent` int,
	`status` varchar(50) DEFAULT 'in_progress',
	`device_info` json,
	`voucher_claimed` boolean DEFAULT false,
	`voucher_code` varchar(191),
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `intelligenzstrukturtest_results_id` PRIMARY KEY(`id`),
	CONSTRAINT `intelligenzstrukturtest_results_session_id_unique` UNIQUE(`session_id`)
);
--> statement-breakpoint
CREATE TABLE `usersdata` (
	`userid` varchar(191),
	`fullname` varchar(191),
	`gender` varchar(191),
	`phone` varchar(191),
	`birthdate` varchar(191),
	`address` text,
	`work` varchar(191),
	`storage` json,
	`createdAt` timestamp DEFAULT (now()),
	`updatedAt` timestamp DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `usersdata_userid_unique` UNIQUE(`userid`)
);
--> statement-breakpoint
ALTER TABLE `psikolog` MODIFY COLUMN `storage` json;