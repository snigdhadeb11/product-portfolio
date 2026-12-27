CREATE TABLE `bookings` (
	`room` text NOT NULL,
	`slot` integer NOT NULL,
	`owner` text NOT NULL,
	PRIMARY KEY(`room`, `slot`),
	FOREIGN KEY (`room`) REFERENCES `sessions`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `one_per_room` ON `bookings` (`room`,`owner`);--> statement-breakpoint
CREATE TABLE `sessions` (
	`id` text PRIMARY KEY NOT NULL,
	`start` integer NOT NULL,
	`count` integer NOT NULL,
	`duration` integer NOT NULL,
	`expires` integer NOT NULL
);
