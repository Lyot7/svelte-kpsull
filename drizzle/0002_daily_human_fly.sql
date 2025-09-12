ALTER TABLE "category" DROP CONSTRAINT "category_parent_id_category_id_fk";
--> statement-breakpoint
ALTER TABLE "user" ADD COLUMN "avatar" text;