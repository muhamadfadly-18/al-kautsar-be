ALTER TABLE "about_contents" ALTER COLUMN "image" SET DATA TYPE text;--> statement-breakpoint
ALTER TABLE "activity_items" ALTER COLUMN "image" SET DATA TYPE text;--> statement-breakpoint
ALTER TABLE "banners" ALTER COLUMN "image" SET DATA TYPE text;--> statement-breakpoint
ALTER TABLE "gallery_items" ALTER COLUMN "image" SET DATA TYPE text;--> statement-breakpoint
ALTER TABLE "kegiatan" ALTER COLUMN "image" SET DATA TYPE text;--> statement-breakpoint
ALTER TABLE "kegiatan" ALTER COLUMN "image" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "promotions" ALTER COLUMN "image" SET DATA TYPE text;