import { Request, Response } from "express";
import { db } from "../db";
import { kegiatan } from "../db/schema";
import { eq, desc } from "drizzle-orm";

export const getKegiatan = async (_: Request, res: Response) => {
    const data = await db
        .select()
        .from(kegiatan)
        .orderBy(desc(kegiatan.id));

    res.json(data);
};

export const getKegiatanById = async (req: Request, res: Response) => {
    const id = Number(req.params.id);

    const data = await db
        .select()
        .from(kegiatan)
        .where(eq(kegiatan.id, id));

    if (!data.length) {
        return res.status(404).json({ message: "Kegiatan tidak ditemukan" });
    }

    res.json(data[0]);
};

export const createKegiatan = async (req: Request, res: Response) => {
    const { title, subTitle, text, image } = req.body;

    if (!title || !subTitle || !text || !image) {
        return res.status(400).json({ message: "Field tidak lengkap" });
    }

    await db.insert(kegiatan).values({
        title,
        subTitle,
        text,
        image,
    });

    res.json({ message: "Kegiatan berhasil ditambahkan" });
};
