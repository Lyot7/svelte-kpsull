ALTER TABLE "subscription" ADD COLUMN "stripe_customer_id" varchar(255);--> statement-breakpoint
ALTER TABLE "subscription" ADD COLUMN "updated_at" timestamp with time zone DEFAULT now() NOT NULL;