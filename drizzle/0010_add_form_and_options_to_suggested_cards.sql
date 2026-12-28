ALTER TABLE `suggested_cards` ADD COLUMN `form` text DEFAULT 'gate' NOT NULL;
--> statement-breakpoint
ALTER TABLE `suggested_cards` ADD COLUMN `options` text;
