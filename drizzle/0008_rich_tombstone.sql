CREATE TABLE "ppdb" (
	"id" serial PRIMARY KEY NOT NULL,
	"nama_siswa" varchar(255) NOT NULL,
	"jenis_kelamin" varchar(50) NOT NULL,
	"tempat_lahir" varchar(255) NOT NULL,
	"tanggal_lahir" varchar(50) NOT NULL,
	"unit_tujuan" varchar(100) NOT NULL,
	"asal_sekolah" varchar(255),
	"nama_orang_tua" varchar(255) NOT NULL,
	"nomor_whatsapp" varchar(50) NOT NULL,
	"email" varchar(255),
	"alamat" text NOT NULL,
	"catatan" text,
	"registration_code" varchar(100),
	"created_at" timestamp DEFAULT now()
);
