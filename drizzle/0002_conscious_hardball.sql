CREATE TABLE `papikostick_results` (
	`id` serial AUTO_INCREMENT NOT NULL,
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
	CONSTRAINT `papikostick_results_id` PRIMARY KEY(`id`),
	CONSTRAINT `papikostick_results_session_id_unique` UNIQUE(`session_id`)
);
--> statement-breakpoint
CREATE TABLE `woodworth_results` (
	`id` serial AUTO_INCREMENT NOT NULL,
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
	CONSTRAINT `woodworth_results_id` PRIMARY KEY(`id`),
	CONSTRAINT `woodworth_results_session_id_unique` UNIQUE(`session_id`)
);
