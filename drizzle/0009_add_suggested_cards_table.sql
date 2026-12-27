CREATE TABLE `suggested_cards` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`respondent_key` text NOT NULL,
	`proposer_name` text NOT NULL,
	`area` text NOT NULL,
	`question` text NOT NULL,
	`line` text,
	`created_at` integer NOT NULL
);
