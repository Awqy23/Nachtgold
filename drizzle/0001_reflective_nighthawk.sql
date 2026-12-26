CREATE TABLE `rooms` (
	`code` text PRIMARY KEY NOT NULL,
	`host` text NOT NULL,
	`guest` text,
	`epoch` integer DEFAULT 0 NOT NULL,
	`htime` integer NOT NULL,
	`gtime` integer DEFAULT 0 NOT NULL,
	`hseq` integer DEFAULT 0 NOT NULL,
	`gseq` integer DEFAULT 0 NOT NULL,
	`frame` text DEFAULT '{}' NOT NULL,
	`peer` text DEFAULT '{}' NOT NULL,
	`shop` text DEFAULT '{}' NOT NULL
);
