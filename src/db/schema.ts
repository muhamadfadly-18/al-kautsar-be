import {
    pgTable,
    serial,
    varchar,
    text,
    timestamp
} from "drizzle-orm/pg-core";

export const banners = pgTable("banners", {
    id: serial("id").primaryKey(),
    title: varchar("title", { length: 255 }),
    text: text("text"),
    image: varchar("image", { length: 255 }),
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