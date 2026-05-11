CREATE TABLE "about_contents" (
	"id" serial PRIMARY KEY NOT NULL,
	"badge" varchar(255) NOT NULL,
	"title" varchar(255) NOT NULL,
	"highlight" varchar(255) NOT NULL,
	"description" text NOT NULL,
	"image" varchar(255) NOT NULL,
	"vision_title" varchar(255) NOT NULL,
	"vision_text" text NOT NULL,
	"motto_title" varchar(255) NOT NULL,
	"motto_items" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"facility_title" varchar(255) NOT NULL,
	"facilities" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "achievement_items" (
	"id" varchar(100) PRIMARY KEY NOT NULL,
	"title" varchar(255) NOT NULL,
	"year" varchar(50) NOT NULL,
	"category" varchar(255) NOT NULL,
	"img" varchar(255) NOT NULL,
	"desc" text NOT NULL,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "activity_items" (
	"id" varchar(100) PRIMARY KEY NOT NULL,
	"title" varchar(255) NOT NULL,
	"category" varchar(255) NOT NULL,
	"date" varchar(100) NOT NULL,
	"image" varchar(255) NOT NULL,
	"desc" text NOT NULL,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "extracurricular_groups" (
	"id" varchar(100) PRIMARY KEY NOT NULL,
	"title" varchar(255) NOT NULL,
	"icon" varchar(255) NOT NULL,
	"gradient" varchar(255) NOT NULL,
	"items" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "gallery_items" (
	"id" varchar(100) PRIMARY KEY NOT NULL,
	"title" varchar(255) NOT NULL,
	"category" varchar(255) NOT NULL,
	"image" varchar(255) NOT NULL,
	"caption" text NOT NULL,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "promotions" (
	"id" varchar(100) PRIMARY KEY NOT NULL,
	"title" varchar(255) NOT NULL,
	"tag" varchar(255) NOT NULL,
	"text" text NOT NULL,
	"button_text" varchar(255) NOT NULL,
	"detail_text" text NOT NULL,
	"image" varchar(255) NOT NULL,
	"accent" varchar(100) NOT NULL,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
ALTER TABLE "banners" ALTER COLUMN "title" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "banners" ALTER COLUMN "text" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "banners" ALTER COLUMN "image" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "banners" ADD COLUMN "primary_label" varchar(255) DEFAULT '';--> statement-breakpoint
ALTER TABLE "banners" ADD COLUMN "primary_href" varchar(255) DEFAULT '';--> statement-breakpoint
ALTER TABLE "banners" ADD COLUMN "secondary_label" varchar(255) DEFAULT '';--> statement-breakpoint
ALTER TABLE "banners" ADD COLUMN "secondary_href" varchar(255) DEFAULT '';