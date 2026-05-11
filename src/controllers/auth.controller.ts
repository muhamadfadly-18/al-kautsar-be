import { Request, Response } from "express";
import { eq } from "drizzle-orm";
import { db } from "../db";
import { admins } from "../db/schema";
import { hashPassword, signToken, verifyPassword } from "../utils/auth";

const sanitizeAdmin = (admin: typeof admins.$inferSelect) => ({
    id: admin.id,
    name: admin.name,
    email: admin.email,
    createdAt: admin.createdAt
});

export const registerAdmin = async (req: Request, res: Response) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                message: "Field name, email, dan password wajib diisi"
            });
        }

        const normalizedEmail = String(email).trim().toLowerCase();
        const existingAdmin = await db
            .select()
            .from(admins)
            .where(eq(admins.email, normalizedEmail));

        if (existingAdmin.length) {
            return res.status(409).json({
                message: "Email sudah terdaftar"
            });
        }

        const passwordHash = await hashPassword(String(password));

        const insertedAdmin = await db
            .insert(admins)
            .values({
                name: String(name).trim(),
                email: normalizedEmail,
                passwordHash
            })
            .returning();

        const admin = insertedAdmin[0];
        const token = signToken({
            sub: admin.id,
            email: admin.email,
            role: "admin"
        });

        return res.status(201).json({
            message: "Admin berhasil didaftarkan",
            token,
            user: sanitizeAdmin(admin)
        });
    } catch (error) {
        console.error("REGISTER_ADMIN_ERROR", error);
        return res.status(500).json({
            message: "Terjadi kesalahan saat register admin"
        });
    }
};

export const loginAdmin = async (req: Request, res: Response) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Email dan password wajib diisi"
            });
        }

        const normalizedEmail = String(email).trim().toLowerCase();
        const adminRows = await db
            .select()
            .from(admins)
            .where(eq(admins.email, normalizedEmail));

        const admin = adminRows[0];

        if (!admin) {
            return res.status(401).json({
                message: "Email atau password salah"
            });
        }

        const isPasswordValid = await verifyPassword(
            String(password),
            admin.passwordHash
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                message: "Email atau password salah"
            });
        }

        const token = signToken({
            sub: admin.id,
            email: admin.email,
            role: "admin"
        });

        return res.json({
            message: "Login berhasil",
            token,
            user: sanitizeAdmin(admin)
        });
    } catch (error) {
        console.error("LOGIN_ADMIN_ERROR", error);
        return res.status(500).json({
            message: "Terjadi kesalahan saat login"
        });
    }
};
