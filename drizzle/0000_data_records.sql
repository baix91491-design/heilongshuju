CREATE TABLE `data_records` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`category` text NOT NULL,
	`country` text NOT NULL,
	`quantity` integer DEFAULT 0 NOT NULL,
	`source` text DEFAULT '' NOT NULL,
	`record_date` text DEFAULT '' NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE INDEX `idx_data_records_country_category` ON `data_records` (`country`,`category`);
--> statement-breakpoint
CREATE INDEX `idx_data_records_created_at` ON `data_records` (`created_at`);
