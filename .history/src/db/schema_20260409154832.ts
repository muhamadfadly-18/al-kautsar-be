import {
    pgTable,
    serial,
    varchar,
    text,
    timestamp,
    jsonb
} from "drizzle-orm/pg-core";

export const banners = pgTable("banners", {
    id: serial("id").primaryKey(),
    title: varchar("title", { length: 255 }).notNull(),
    text: text("text").notNull(),
    image: varchar("image", { length: 255 }).notNull(),
    primaryLabel: varchar("primary_label", { length: 255 }).default(""),
    primaryHref: varchar("primary_href", { length: 255 }).default(""),
    secondaryLabel: varchar("secondary_label", { length: 255 }).default(""),
    secondaryHref: varchar("secondary_href", { length: 255 }).default(""),
    createdAt: timestamp("created_at").defaultNow()
});

export const kegiatan = pgTable("kegiatan", {
    id: serial("id").primaryKey(),
    title: varchar("title", { length: 255 }).notNull(),
    subTitle: varchar("sub_title", { length: 255 }),
    text: text("text"),
    image: varchar("image", { length: 255 }),
    createdAt: timestamp("created_at").defaultNow()
});

export const admins = pgTable("admins", {
    id: serial("id").primaryKey(),
    name: varchar("name", { length: 255 }).notNull(),
    email: varchar("email", { length: 255 }).notNull().unique(),
    passwordHash: text("password_hash").notNull(),
    createdAt: timestamp("created_at").defaultNow()
});

export const promotions = pgTable("promotions", {
    id: varchar("id", { length: 100 }).primaryKey(),
    title: varchar("title", { length: 255 }).notNull(),
    tag: varchar("tag", { length: 255 }).notNull(),
    text: text("text").notNull(),
    buttonText: varchar("button_text", { length: 255 }).notNull(),
    detailText: text("detail_text").notNull(),
    image: varchar("image", { length: 255 }).notNull(),
    accent: varchar("accent", { length: 100 }).notNull(),
    createdAt: timestamp("created_at").defaultNow()
});

export const galleryItems = pgTable("gallery_items", {
    id: varchar("id", { length: 100 }).primaryKey(),
    title: varchar("title", { length: 255 }).notNull(),
    category: varchar("category", { length: 255 }).notNull(),
    image: varchar("image", { length: 255 }).notNull(),
    caption: text("caption").notNull(),
    createdAt: timestamp("created_at").defaultNow()
});

export const activityItems = pgTable("activity_items", {
    id: varchar("id", { length: 100 }).primaryKey(),
    title: varchar("title", { length: 255 }).notNull(),
    category: varchar("category", { length: 255 }).notNull(),
    date: varchar("date", { length: 100 }).notNull(),
    image: varchar("image", { length: 255 }).notNull(),
    desc: text("desc").notNull(),
    createdAt: timestamp("created_at").defaultNow()
});

export const achievementItems = pgTable("achievement_items", {
    id: varchar("id", { length: 100 }).primaryKey(),
    title: varchar("title", { length: 255 }).notNull(),
    year: varchar("year", { length: 50 }).notNull(),
    category: varchar("category", { length: 255 }).notNull(),
    img: varchar("img", { length: 255 }).notNull(),
    desc: text("desc").notNull(),
    createdAt: timestamp("created_at").defaultNow()
});

export const aboutContents = pgTable("about_contents", {
    id: serial("id").primaryKey(),
    badge: varchar("badge", { length: 255 }).notNull(),
    title: varchar("title", { length: 255 }).notNull(),
    highlight: varchar("highlight", { length: 255 }).notNull(),
    description: text("description").notNull(),
    image: varchar("image", { length: 255 }).notNull(),
    visionTitle: varchar("vision_title", { length: 255 }).notNull(),
    visionText: text("vision_text").notNull(),
    mottoTitle: varchar("motto_title", { length: 255 }).notNull(),
    mottoItems: jsonb("motto_items").$type<string[]>().notNull().default([]),
    facilityTitle: varchar("facility_title", { length: 255 }).notNull(),
    facilities: jsonb("facilities").$type<string[]>().notNull().default([]),
    createdAt: timestamp("created_at").defaultNow()
});

export const extracurricularGroups = pgTable("extracurricular_groups", {
    id: varchar("id", { length: 100 }).primaryKey(),
    title: varchar("title", { length: 255 }).notNull(),
    icon: varchar("icon", { length: 255 }).notNull(),
    gradient: varchar("gradient", { length: 255 }).notNull(),
    items: jsonb("items").$type<string[]>().notNull().default([]),
    createdAt: timestamp("created_at").defaultNow()
});
