import {
  date,
  integer,
  pgTable,
  serial,
  varchar,
  text,
  timestamp,
  jsonb,
} from "drizzle-orm/pg-core";

export const banners = pgTable("banners", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  text: text("text").notNull(),
  image: text("image").notNull(),
  primaryLabel: varchar("primary_label", { length: 255 }).default(""),
  primaryHref: varchar("primary_href", { length: 255 }).default(""),
  secondaryLabel: varchar("secondary_label", { length: 255 }).default(""),
  secondaryHref: varchar("secondary_href", { length: 255 }).default(""),
  createdAt: timestamp("created_at").defaultNow(),
});

export const kegiatan = pgTable("kegiatan", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  subTitle: varchar("sub_title", { length: 255 }),
  text: text("text"),
  image: text("image").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const admins = pgTable("admins", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const organizations = pgTable("organizations", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  subtitle: text("subtitle").notNull(),
  head: jsonb("head").$type<Record<string, unknown>>().notNull().default({}),
  leaders: jsonb("leaders").$type<Record<string, unknown>[]>().notNull().default([]),
  sections: jsonb("sections").$type<Record<string, unknown>[]>().notNull().default([]),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const promotions = pgTable("promotions", {
  id: varchar("id", { length: 100 }).primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  tag: varchar("tag", { length: 255 }).notNull(),
  text: text("text").notNull(),
  buttonText: varchar("button_text", { length: 255 }).notNull(),
  detailText: text("detail_text").notNull(),
  image: text("image").notNull(),
  accent: varchar("accent", { length: 100 }).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const galleryItems = pgTable("gallery_items", {
  id: varchar("id", { length: 100 }).primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  category: varchar("category", { length: 255 }).notNull(),
  image: text("image").notNull(),
  caption: text("caption").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const activityItems = pgTable("activity_items", {
  id: varchar("id", { length: 100 }).primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  category: varchar("category", { length: 255 }).notNull(),
  date: varchar("date", { length: 100 }).notNull(),
  image: text("image").notNull(),
  desc: text("desc").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const achievementItems = pgTable("achievement_items", {
  id: varchar("id", { length: 100 }).primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  year: varchar("year", { length: 50 }).notNull(),
  category: varchar("category", { length: 255 }).notNull(),
  img: text("img").notNull(), 
  desc: text("desc").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const aboutContents = pgTable("about_contents", {
  id: serial("id").primaryKey(),
  badge: varchar("badge", { length: 255 }).notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  highlight: varchar("highlight", { length: 255 }).notNull(),
  description: text("description").notNull(),
  image: text("image").notNull(),
  visionTitle: varchar("vision_title", { length: 255 }).notNull(),
  visionText: text("vision_text").notNull(),
  mottoTitle: varchar("motto_title", { length: 255 }).notNull(),
  mottoItems: jsonb("motto_items").$type<string[]>().notNull().default([]),
  facilityTitle: varchar("facility_title", { length: 255 }).notNull(),
  facilities: jsonb("facilities").$type<string[]>().notNull().default([]),
  createdAt: timestamp("created_at").defaultNow(),
});

export const extracurricularGroups = pgTable("extracurricular_groups", {
  id: varchar("id", { length: 100 }).primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  icon: varchar("icon", { length: 255 }).notNull(),
  gradient: varchar("gradient", { length: 255 }).notNull(),
  items: jsonb("items").$type<string[]>().notNull().default([]),
  createdAt: timestamp("created_at").defaultNow(),
});

export const centers = pgTable("centers", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull().unique(),
  code: varchar("code", { length: 100 }).unique(),
  address: text("address"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const branches = pgTable("branches", {
  id: serial("id").primaryKey(),
  centerId: integer("center_id").references(() => centers.id, {
    onDelete: "set null",
  }),
  name: varchar("name", { length: 255 }).notNull().unique(),
  code: varchar("code", { length: 100 }).unique(),
  address: text("address"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const classes = pgTable("classes", {
  id: serial("id").primaryKey(),
  branchId: integer("branch_id").references(() => branches.id, {
    onDelete: "set null",
  }),
  name: varchar("name", { length: 255 }).notNull().unique(),
  level: varchar("level", { length: 100 }),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const students = pgTable("students", {
  id: serial("id").primaryKey(),
  nis: varchar("nis", { length: 100 }).notNull().unique(),
  name: varchar("name", { length: 255 }).notNull(),
  gender: varchar("gender", { length: 20 }).notNull(),
  placeOfBirth: varchar("place_of_birth", { length: 255 }),
  birthDate: date("birth_date"),
  address: text("address"),
  phone: varchar("phone", { length: 50 }),
  guardianName: varchar("guardian_name", { length: 255 }),
  status: varchar("status", { length: 50 }).notNull().default("active"),
  centerId: integer("center_id").references(() => centers.id, {
    onDelete: "set null",
  }),
  branchId: integer("branch_id").references(() => branches.id, {
    onDelete: "set null",
  }),
  classId: integer("class_id").references(() => classes.id, {
    onDelete: "set null",
  }),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});


export const ppdb = pgTable("ppdb", {
  id: serial("id").primaryKey(),
  namaSiswa: varchar("nama_siswa", { length: 255 }).notNull(),
  jenisKelamin: varchar("jenis_kelamin", { length: 50 }).notNull(),
  tempatLahir: varchar("tempat_lahir", { length: 255 }).notNull(),
  tanggalLahir: varchar("tanggal_lahir", { length: 50 }).notNull(),
  unitTujuan: varchar("unit_tujuan", { length: 100 }).notNull(),
  asalSekolah: varchar("asal_sekolah", { length: 255 }),
  namaOrangTua: varchar("nama_orang_tua", { length: 255 }).notNull(),
  nomorWhatsapp: varchar("nomor_whatsapp", { length: 50 }).notNull(),
  email: varchar("email", { length: 255 }),
  alamat: text("alamat").notNull(),
  catatan: text("catatan"),
  registrationCode: varchar("registration_code", { length: 100 }),
  createdAt: timestamp("created_at").defaultNow(),
});
