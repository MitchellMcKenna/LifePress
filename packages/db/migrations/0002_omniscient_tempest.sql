CREATE TABLE "following" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"actor_uri" text NOT NULL,
	"handle" text,
	"name" text,
	"avatar_url" text,
	"summary_html" text,
	"url" text,
	"inbox_url" text NOT NULL,
	"shared_inbox_url" text,
	"follow_activity_id" text,
	"state" text DEFAULT 'pending' NOT NULL,
	"accepted_at" timestamp with time zone,
	"last_attempt_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "inbox_items" (
	"id" bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "inbox_items_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1),
	"user_id" uuid NOT NULL,
	"source" text NOT NULL,
	"following_id" uuid,
	"connection_id" uuid,
	"ap_object_id" text,
	"external_id" text NOT NULL,
	"object_type" text NOT NULL,
	"as2" jsonb NOT NULL,
	"author_name" text,
	"author_handle" text,
	"author_url" text,
	"author_avatar_url" text,
	"boosted_by" jsonb,
	"title" text,
	"summary_html" text,
	"body_html" text,
	"url" text,
	"image_url" text,
	"published_at" timestamp with time zone NOT NULL,
	"received_at" timestamp with time zone DEFAULT now() NOT NULL,
	"read_at" timestamp with time zone,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
ALTER TABLE "following" ADD CONSTRAINT "following_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inbox_items" ADD CONSTRAINT "inbox_items_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inbox_items" ADD CONSTRAINT "inbox_items_following_id_following_id_fk" FOREIGN KEY ("following_id") REFERENCES "public"."following"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inbox_items" ADD CONSTRAINT "inbox_items_connection_id_connections_id_fk" FOREIGN KEY ("connection_id") REFERENCES "public"."connections"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "following_user_actor_idx" ON "following" USING btree ("user_id","actor_uri");--> statement-breakpoint
CREATE INDEX "following_actor_idx" ON "following" USING btree ("actor_uri");--> statement-breakpoint
CREATE UNIQUE INDEX "inbox_items_dedup_idx" ON "inbox_items" USING btree ("user_id","external_id");--> statement-breakpoint
CREATE INDEX "inbox_items_feed_idx" ON "inbox_items" USING btree ("user_id","published_at" DESC NULLS LAST,"id" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "inbox_items_ap_object_idx" ON "inbox_items" USING btree ("ap_object_id");