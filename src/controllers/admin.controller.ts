import { Request, Response } from "express";
import { desc, eq, or, sql } from "drizzle-orm";
import { db } from "../db";
import { admins } from "../db/schema";
import { hashPassword } from "../utils/auth";

const text = (value: unknown) => String(value ?? "").trim();
const toId = (value: unknown) => {
    const parsed = Number(value);
    return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
};

const normalizeEmail = (value: unknown) => text(value).toLowerCase();
const isValidEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

const sanitizeAdmin = (admin: typeof admins.$inferSelect) => ({
    id: admin.id,
    name: admin.name,
    email: admin.email,
    createdAt: admin.createdAt
});

const handleError = (code: string, message: string, res: Response, error: unknown) => {
    console.error(code, error);

    const dbError = error as { code?: string } | undefined;
    if (dbError?.code === "23505") {
        return res.status(409).json({ message: "Email sudah terdaftar" });
    }

    return res.status(500).json({ message });
};

export const listAdmins = async (req: Request, res: Response) => {
    try {
        const search = text(req.query.search);
        const whereClause = search
            ? or(
                  sql`${admins.name} ILIKE ${`%${search}%`}`,
                  sql`${admins.email} ILIKE ${`%${search}%`}`
              )
            : undefined;

        const rows = await db
            .select()
            .from(admins)
            .where(whereClause)
            .orderBy(desc(admins.createdAt));

        return res.json(rows.map(sanitizeAdmin));
    } catch (error) {
        return handleError("LIST_ADMINS_ERROR", "Terjadi kesalahan saat mengambil data admin", res, error);
    }
};

export const getAdminDetail = async (req: Request, res: Response) => {
    try {
        const id = toId(req.params.id);
        if (!id) return res.status(400).json({ message: "ID admin tidak valid" });

        const rows = await db.select().from(admins).where(eq(admins.id, id)).limit(1);
        return rows[0]
            ? res.json(sanitizeAdmin(rows[0]))
            : res.status(404).json({ message: "Admin tidak ditemukan" });
    } catch (error) {
        return handleError("GET_ADMIN_DETAIL_ERROR", "Terjadi kesalahan saat mengambil detail admin", res, error);
    }
};

export const createAdmin = async (req: Request, res: Response) => {
    try {
        const name = text(req.body.name);
        const email = normalizeEmail(req.body.email);
        const password = text(req.body.password);

        if (!name || !email || !password) {
            return res.status(400).json({ message: "Field name, email, dan password wajib diisi" });
        }

        if (!isValidEmail(email)) {
            return res.status(400).json({ message: "Format email tidak valid" });
        }

        const passwordHash = await hashPassword(password);
        const inserted = await db
            .insert(admins)
            .values({ name, email, passwordHash })
            .returning();

        return res.status(201).json(sanitizeAdmin(inserted[0]));
    } catch (error) {
        return handleError("CREATE_ADMIN_ERROR", "Terjadi kesalahan saat menambah admin", res, error);
    }
};

export const updateAdmin = async (req: Request, res: Response) => {
    try {
        const id = toId(req.params.id);
        if (!id) return res.status(400).json({ message: "ID admin tidak valid" });

        const name = text(req.body.name);
        const email = normalizeEmail(req.body.email);
        const password = text(req.body.password);

        if (!name || !email) {
            return res.status(400).json({ message: "Field name dan email wajib diisi" });
        }

        if (!isValidEmail(email)) {
            return res.status(400).json({ message: "Format email tidak valid" });
        }

        const payload: Partial<typeof admins.$inferInsert> = {
            name,
            email
        };

        if (password) {
            payload.passwordHash = await hashPassword(password);
        }

        const updated = await db
            .update(admins)
            .set(payload)
            .where(eq(admins.id, id))
            .returning();

        return updated[0]
            ? res.json(sanitizeAdmin(updated[0]))
            : res.status(404).json({ message: "Admin tidak ditemukan" });
    } catch (error) {
        return handleError("UPDATE_ADMIN_ERROR", "Terjadi kesalahan saat mengubah admin", res, error);
    }
};

export const deleteAdmin = async (req: Request, res: Response) => {
    try {
        const id = toId(req.params.id);
        if (!id) return res.status(400).json({ message: "ID admin tidak valid" });

        const deleted = await db.delete(admins).where(eq(admins.id, id)).returning();
        return deleted[0]
            ? res.json({ message: "Admin berhasil dihapus" })
            : res.status(404).json({ message: "Admin tidak ditemukan" });
    } catch (error) {
        return handleError("DELETE_ADMIN_ERROR", "Terjadi kesalahan saat menghapus admin", res, error);
    }
};
