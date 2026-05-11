import { Request, Response } from "express";
import { desc, eq, or, sql } from "drizzle-orm";
import { db } from "../db";
import { users } from "../db/schema";
import { hashPassword } from "../utils/auth";

const text = (value: unknown) => String(value ?? "").trim();
const toId = (value: unknown) => {
    const parsed = Number(value);
    return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
};

const normalizeEmail = (value: unknown) => text(value).toLowerCase();
const isValidEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

const sanitizeUser = (user: typeof users.$inferSelect) => ({
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt
});

const handleError = (code: string, message: string, res: Response, error: unknown) => {
    console.error(code, error);

    const dbError = error as { code?: string } | undefined;
    if (dbError?.code === "23505") {
        return res.status(409).json({ message: "Email sudah terdaftar" });
    }

    return res.status(500).json({ message });
};

export const listUsers = async (req: Request, res: Response) => {
    try {
        const search = text(req.query.search);
        const role = text(req.query.role);

        const whereClause = search
            ? or(
                sql`${users.name} ILIKE ${`%${search}%`}`,
                sql`${users.email} ILIKE ${`%${search}%`}`
            )
            : role
              ? eq(users.role, role)
              : undefined;

        const rows = await db
            .select()
            .from(users)
            .where(
                search && role
                    ? sql`(${users.name} ILIKE ${`%${search}%`} OR ${users.email} ILIKE ${`%${search}%`}) AND ${users.role} = ${role}`
                    : whereClause
            )
            .orderBy(desc(users.createdAt));

        return res.json(rows.map(sanitizeUser));
    } catch (error) {
        return handleError("LIST_USERS_ERROR", "Terjadi kesalahan saat mengambil data user", res, error);
    }
};

export const getUserDetail = async (req: Request, res: Response) => {
    try {
        const id = toId(req.params.id);
        if (!id) return res.status(400).json({ message: "ID user tidak valid" });

        const rows = await db.select().from(users).where(eq(users.id, id)).limit(1);
        return rows[0]
            ? res.json(sanitizeUser(rows[0]))
            : res.status(404).json({ message: "User tidak ditemukan" });
    } catch (error) {
        return handleError("GET_USER_DETAIL_ERROR", "Terjadi kesalahan saat mengambil detail user", res, error);
    }
};

export const createUser = async (req: Request, res: Response) => {
    try {
        const name = text(req.body.name);
        const email = normalizeEmail(req.body.email);
        const password = text(req.body.password);
        const role = text(req.body.role) || "user";

        if (!name || !email || !password) {
            return res.status(400).json({ message: "Field name, email, dan password wajib diisi" });
        }

        if (!isValidEmail(email)) {
            return res.status(400).json({ message: "Format email tidak valid" });
        }

        const passwordHash = await hashPassword(password);
        const inserted = await db
            .insert(users)
            .values({ name, email, passwordHash, role })
            .returning();

        return res.status(201).json(sanitizeUser(inserted[0]));
    } catch (error) {
        return handleError("CREATE_USER_ERROR", "Terjadi kesalahan saat menambah user", res, error);
    }
};

export const updateUser = async (req: Request, res: Response) => {
    try {
        const id = toId(req.params.id);
        if (!id) return res.status(400).json({ message: "ID user tidak valid" });

        const name = text(req.body.name);
        const email = normalizeEmail(req.body.email);
        const password = text(req.body.password);
        const role = text(req.body.role) || "user";

        if (!name || !email) {
            return res.status(400).json({ message: "Field name dan email wajib diisi" });
        }

        if (!isValidEmail(email)) {
            return res.status(400).json({ message: "Format email tidak valid" });
        }

        const payload: Partial<typeof users.$inferInsert> = {
            name,
            email,
            role,
            updatedAt: new Date()
        };

        if (password) {
            payload.passwordHash = await hashPassword(password);
        }

        const updated = await db
            .update(users)
            .set(payload)
            .where(eq(users.id, id))
            .returning();

        return updated[0]
            ? res.json(sanitizeUser(updated[0]))
            : res.status(404).json({ message: "User tidak ditemukan" });
    } catch (error) {
        return handleError("UPDATE_USER_ERROR", "Terjadi kesalahan saat mengubah user", res, error);
    }
};

export const deleteUser = async (req: Request, res: Response) => {
    try {
        const id = toId(req.params.id);
        if (!id) return res.status(400).json({ message: "ID user tidak valid" });

        const deleted = await db.delete(users).where(eq(users.id, id)).returning();
        return deleted[0]
            ? res.json({ message: "User berhasil dihapus" })
            : res.status(404).json({ message: "User tidak ditemukan" });
    } catch (error) {
        return handleError("DELETE_USER_ERROR", "Terjadi kesalahan saat menghapus user", res, error);
    }
};
