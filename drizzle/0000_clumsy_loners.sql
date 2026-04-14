CREATE TABLE `accounts` (
	`id` varchar(191) NOT NULL,
	`userId` varchar(191) NOT NULL,
	`type` varchar(191) NOT NULL,
	`provider` varchar(191) NOT NULL,
	`providerAccountId` varchar(191) NOT NULL,
	`refresh_token` varchar(500),
	`access_token` varchar(500),
	`expires_at` int,
	`token_type` varchar(191),
	`scope` varchar(191),
	`role` varchar(191) DEFAULT 'user',
	`isVerified` boolean DEFAULT false,
	`isDeleted` boolean DEFAULT false,
	`id_token` varchar(500),
	`session_state` varchar(191),
	CONSTRAINT `accounts_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `cms` (
	`id` varchar(50) NOT NULL,
	`cms` json,
	`delete` boolean NOT NULL DEFAULT false,
	`status` boolean NOT NULL DEFAULT false,
	`createdAt` timestamp DEFAULT (now()),
	`updatedAt` timestamp DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `cms_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `psikolog` (
	`user_id` varchar(191),
	`fullname` text,
	`gender` text,
	`email` text,
	`telepone` text,
	`tanggal_lahir` text,
	`pendidikan` text,
	`jurusan` text,
	`keahlian_lain` json,
	`bidang` text,
	`profesi` text,
	`jadwal` json,
	`storage` text,
	`status` boolean NOT NULL DEFAULT false,
	`createdAt` timestamp DEFAULT (now()),
	`updatedAt` timestamp DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `psikolog_user_id_unique` UNIQUE(`user_id`)
);
--> statement-breakpoint
CREATE TABLE `rules` (
	`id` varchar(191) NOT NULL,
	`psikotesId` varchar(191) NOT NULL,
	`rules` json NOT NULL,
	`status` boolean NOT NULL DEFAULT false,
	`delete` boolean NOT NULL DEFAULT false,
	`createdAt` timestamp DEFAULT (now()),
	`updatedAt` timestamp DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `rules_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `sessions` (
	`id` varchar(191) NOT NULL,
	`sessionToken` varchar(191),
	`userId` varchar(191) NOT NULL,
	`expires` timestamp NOT NULL,
	`accessToken` varchar(500),
	`refreshToken` varchar(500),
	`accessTokenExpires` timestamp,
	`ipAddress` varchar(45),
	`lastActivity` timestamp,
	`userAgent` varchar(500),
	`createdAt` timestamp DEFAULT (now()),
	`updatedAt` timestamp DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `sessions_id` PRIMARY KEY(`id`),
	CONSTRAINT `sessions_sessionToken_unique` UNIQUE(`sessionToken`)
);
--> statement-breakpoint
CREATE TABLE `storage` (
	`storage_id` varchar(191),
	`user_id` varchar(191),
	`filename` text NOT NULL,
	`description` text,
	`data` json NOT NULL,
	`createdAt` timestamp DEFAULT (now()),
	CONSTRAINT `storage_storage_id_unique` UNIQUE(`storage_id`),
	CONSTRAINT `storage_user_id_unique` UNIQUE(`user_id`)
);
--> statement-breakpoint
CREATE TABLE `users` (
	`id` varchar(191) NOT NULL,
	`name` varchar(191),
	`username` varchar(191),
	`email` varchar(191),
	`emailVerified` timestamp,
	`image` text,
	`password` varchar(255),
	`role` varchar(191) DEFAULT 'user',
	`isVerified` boolean DEFAULT false,
	`isDeleted` boolean DEFAULT false,
	`createdAt` timestamp DEFAULT (now()),
	`updatedAt` timestamp DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `users_id` PRIMARY KEY(`id`),
	CONSTRAINT `users_username_unique` UNIQUE(`username`),
	CONSTRAINT `users_email_unique` UNIQUE(`email`)
);
--> statement-breakpoint
CREATE TABLE `verification_tokens` (
	`identifier` varchar(191) NOT NULL,
	`token` varchar(191) NOT NULL,
	`expires` timestamp NOT NULL
);
--> statement-breakpoint
CREATE TABLE `vouchers` (
	`code` varchar(191) NOT NULL,
	`psikotesId` varchar(191) NOT NULL,
	`name` varchar(191) NOT NULL,
	`discount` int NOT NULL,
	`status` boolean NOT NULL DEFAULT false,
	`expiresAt` timestamp NOT NULL,
	`createdAt` timestamp DEFAULT (now()),
	CONSTRAINT `vouchers_code` PRIMARY KEY(`code`)
);
