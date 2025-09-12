ALTER TABLE "subscription" ADD COLUMN "is_active" boolean DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE "subscription" ADD COLUMN "is_cancelled" boolean DEFAULT false NOT NULL;