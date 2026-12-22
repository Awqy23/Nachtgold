CREATE TABLE `passes` (
	`id` text PRIMARY KEY NOT NULL,
	`owner` text NOT NULL,
	`device` text,
	`proof` text,
	`created` integer NOT NULL
);
