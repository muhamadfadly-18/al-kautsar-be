CREATE TABLE "kegiatan" (
	"id" serial PRIMARY KEY NOT NULL,
	"title" varchar(255) NOT NULL,
	"sub_title" varchar(255),
	"text" text,
	"image" varchar(255),
	"created_at" timestamp DEFAULT now()
);
