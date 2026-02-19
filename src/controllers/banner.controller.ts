import { Request, Response } from "express";
import { db } from "../db";
import { banners } from "../db/schema";
import { desc } from "drizzle-orm";

export const getBanners = async (_: Request, res: Response) => {
    const data = await db
        .select()
        .from(banners)
        .orderBy(desc(banners.id));

    res.json(data);
};

export const createBanner = async (req: Request, res: Response) => {
    const { title, text, image } = req.body;

    await db.insert(banners).values({
        title,
        text,
        image
    });

    res.json({ message: "Banner berhasil ditambahkan" });
};
