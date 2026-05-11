import { Request, Response } from "express";
import { db } from "../db"; // sesuaikan path
import { ppdb } from "../db/schema";
import { eq, gt } from "drizzle-orm";
import { sendAdminNotification } from "../utils/mailer";

/**
 * ✅ CREATE PPDB
 */
export const createPpdb = async (req: Request, res: Response) => {
  try {
    const data = req.body;
    conso

    // validasi sederhana
    if (!data.namaSiswa || !data.nomorWhatsapp) {
      return res.status(400).json({
        message: "Nama siswa dan nomor WhatsApp wajib diisi",
      });
    }

    const registrationCode = `PPDB-${Date.now().toString().slice(-6)}`;

    const result = await db.insert(ppdb).values({
      ...data,
      registrationCode,
    });

    await sendAdminNotification(
      data.namaSiswa,
      data.email || "-",
      data.nomorWhatsapp,
    );

    return res.status(201).json({
      message: "Pendaftaran berhasil",
      registrationCode,
      result,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Gagal menyimpan data",
    });
  }
};

/**
 * ✅ GET ALL
 */
export const getAllPpdb = async (_req: Request, res: Response) => {
  try {
    const result = await db.select().from(ppdb);
    return res.json(result);
  } catch (error) {
    return res.status(500).json({
      message: "Gagal ambil data",
    });
  }
};

/**
 * ✅ GET BY ID
 */
export const getPpdbById = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);

    const result = await db.select().from(ppdb).where(eq(ppdb.id, id));

    if (!result.length) {
      return res.status(404).json({
        message: "Data tidak ditemukan",
      });
    }

    return res.json(result[0]);
  } catch (error) {
    return res.status(500).json({
      message: "Error ambil data",
    });
  }
};

/**
 * ✅ DELETE
 */
export const deletePpdb = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);

    await db.delete(ppdb).where(eq(ppdb.id, id));

    return res.json({
      message: "Berhasil dihapus",
    });
  } catch (error) {
    return res.status(500).json({
      message: "Gagal hapus data",
    });
  }
};

export const getPpdbSummary = async (req: Request, res: Response) => {
  try {
    const { lastSeenAt } = req.query;

    let dataBaru;

    if (lastSeenAt) {
      dataBaru = await db
        .select()
        .from(ppdb)
        .where(gt(ppdb.createdAt, new Date(lastSeenAt as string)));
    } else {
      dataBaru = await db.select().from(ppdb);
    }

    return res.json({
      summary: {
        baru: dataBaru.length,
      },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Gagal ambil summary",
    });
  }
};
