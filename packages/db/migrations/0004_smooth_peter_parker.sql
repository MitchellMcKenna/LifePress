ALTER TABLE "inbox_items" ADD COLUMN "interact" jsonb;--> statement-breakpoint
ALTER TABLE "inbox_items" ADD COLUMN "liked_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "inbox_items" ADD COLUMN "boosted_at" timestamp with time zone;