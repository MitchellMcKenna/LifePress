ALTER TABLE "connections" ADD COLUMN "flows" jsonb;--> statement-breakpoint
ALTER TABLE "connections" ADD COLUMN "flow_cursors" jsonb;--> statement-breakpoint
UPDATE "connections" SET "flows" = jsonb_build_array("destination") WHERE "flows" IS NULL;
