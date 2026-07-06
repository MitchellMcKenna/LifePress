-- Full-text search: generated tsvector columns (title/body/summary + author),
-- HTML stripped, weighted (title/author > body). GIN-indexed.
ALTER TABLE "items" ADD COLUMN "search_tsv" tsvector
  GENERATED ALWAYS AS (
    setweight(to_tsvector('english', coalesce("title", '')), 'A') ||
    setweight(to_tsvector('english', regexp_replace(coalesce("summary_html", '') || ' ' || coalesce("body_html", ''), '<[^>]+>', ' ', 'g')), 'B')
  ) STORED;
--> statement-breakpoint
CREATE INDEX "items_search_idx" ON "items" USING gin ("search_tsv");
--> statement-breakpoint
ALTER TABLE "inbox_items" ADD COLUMN "search_tsv" tsvector
  GENERATED ALWAYS AS (
    setweight(to_tsvector('english', coalesce("title", '') || ' ' || coalesce("author_name", '') || ' ' || coalesce("author_handle", '')), 'A') ||
    setweight(to_tsvector('english', regexp_replace(coalesce("summary_html", '') || ' ' || coalesce("body_html", ''), '<[^>]+>', ' ', 'g')), 'B')
  ) STORED;
--> statement-breakpoint
CREATE INDEX "inbox_items_search_idx" ON "inbox_items" USING gin ("search_tsv");
