CREATE TABLE `respondent_credentials` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`credential` text NOT NULL,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `respondent_credentials_credential` ON `respondent_credentials` (`credential`);
