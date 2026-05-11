ALTER TABLE "organizations" DROP CONSTRAINT "organizations_name_unique";--> statement-breakpoint
ALTER TABLE "organizations" DROP CONSTRAINT "organizations_code_unique";--> statement-breakpoint
ALTER TABLE "organizations" ADD COLUMN "title" varchar(255) NOT NULL;--> statement-breakpoint
ALTER TABLE "organizations" ADD COLUMN "subtitle" text NOT NULL;--> statement-breakpoint
ALTER TABLE "organizations" ADD COLUMN "head" jsonb DEFAULT '{}'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "organizations" ADD COLUMN "leaders" jsonb DEFAULT '[]'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "organizations" ADD COLUMN "sections" jsonb DEFAULT '[]'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "organizations" DROP COLUMN "name";--> statement-breakpoint
ALTER TABLE "organizations" DROP COLUMN "code";--> statement-breakpoint
ALTER TABLE "organizations" DROP COLUMN "description";