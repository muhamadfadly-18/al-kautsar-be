import { Request, Response } from "express";
import multer from "multer";
import { and, asc, desc, eq, sql } from "drizzle-orm";
import * as XLSX from "xlsx";
import { db } from "../db";
import { branches, centers, classes, students } from "../db/schema";

export const studentImportUpload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024 }
});

const text = (value: unknown) => String(value ?? "").trim();
const optionalText = (value: unknown) => {
    const valueText = text(value);
    return valueText || null;
};

const toId = (value: unknown) => {
    const parsed = Number(value);
    return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
};

const normalizeGender = (value: unknown) => {
    const normalized = text(value).toLowerCase();

    if (["l", "lk", "laki", "laki-laki", "male", "pria", "cowo"].includes(normalized)) {
        return "L";
    }

    if (["p", "pr", "perempuan", "female", "wanita", "cewe", "cewek"].includes(normalized)) {
        return "P";
    }

    return "";
};

const parseDate = (value: unknown) => {
    if (!value) {
        return null;
    }

    if (value instanceof Date && !Number.isNaN(value.getTime())) {
        return value.toISOString().slice(0, 10);
    }

    if (typeof value === "number") {
        const parsed = XLSX.SSF.parse_date_code(value);
        if (parsed) {
            return `${parsed.y}-${String(parsed.m).padStart(2, "0")}-${String(parsed.d).padStart(2, "0")}`;
        }
    }

    const raw = text(value);
    if (!raw) {
        return null;
    }

    const parsed = new Date(raw);
    return Number.isNaN(parsed.getTime()) ? null : parsed.toISOString().slice(0, 10);
};

const mapStudent = (row: {
    id: number;
    nis: string;
    name: string;
    gender: string;
    placeOfBirth: string | null;
    birthDate: string | null;
    address: string | null;
    phone: string | null;
    guardianName: string | null;
    status: string;
    centerId: number | null;
    centerName: string | null;
    branchId: number | null;
    branchName: string | null;
    classId: number | null;
    className: string | null;
    createdAt: Date | null;
    updatedAt: Date | null;
}) => ({
    id: row.id,
    nis: row.nis,
    name: row.name,
    gender: row.gender,
    placeOfBirth: row.placeOfBirth,
    birthDate: row.birthDate,
    address: row.address,
    phone: row.phone,
    guardianName: row.guardianName,
    status: row.status,
    center: row.centerId ? { id: row.centerId, name: row.centerName } : null,
    branch: row.branchId ? { id: row.branchId, name: row.branchName } : null,
    class: row.classId ? { id: row.classId, name: row.className } : null,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt
});

const studentSelect = {
    id: students.id,
    nis: students.nis,
    name: students.name,
    gender: students.gender,
    placeOfBirth: students.placeOfBirth,
    birthDate: students.birthDate,
    address: students.address,
    phone: students.phone,
    guardianName: students.guardianName,
    status: students.status,
    centerId: students.centerId,
    centerName: centers.name,
    branchId: students.branchId,
    branchName: branches.name,
    classId: students.classId,
    className: classes.name,
    createdAt: students.createdAt,
    updatedAt: students.updatedAt
};

const buildStudentFilters = (req: Request) => {
    const conditions = [];
    const search = text(req.query.search);
    const gender = normalizeGender(req.query.gender);
    const classId = toId(req.query.classId);
    const branchId = toId(req.query.branchId);
    const centerId = toId(req.query.centerId);

    if (search) {
        conditions.push(
            sql`(${students.name} ILIKE ${`%${search}%`} OR ${students.nis} ILIKE ${`%${search}%`})`
        );
    }
    if (gender) conditions.push(eq(students.gender, gender));
    if (classId) conditions.push(eq(students.classId, classId));
    if (branchId) conditions.push(eq(students.branchId, branchId));
    if (centerId) conditions.push(eq(students.centerId, centerId));

    return conditions.length ? and(...conditions) : undefined;
};

const getOrCreateCenter = async (name: string) => {
    const centerName = text(name);
    if (!centerName) return null;

    const existing = await db.select().from(centers).where(eq(centers.name, centerName)).limit(1);
    if (existing[0]) return existing[0];

    const inserted = await db.insert(centers).values({ name: centerName }).returning();
    return inserted[0];
};

const getOrCreateBranch = async (name: string, centerId: number | null) => {
    const branchName = text(name);
    if (!branchName) return null;

    const existing = await db.select().from(branches).where(eq(branches.name, branchName)).limit(1);
    if (existing[0]) {
        if (!existing[0].centerId && centerId) {
            const updated = await db
                .update(branches)
                .set({ centerId, updatedAt: new Date() })
                .where(eq(branches.id, existing[0].id))
                .returning();
            return updated[0];
        }
        return existing[0];
    }

    const inserted = await db.insert(branches).values({ name: branchName, centerId }).returning();
    return inserted[0];
};

const getOrCreateClass = async (name: string, branchId: number | null) => {
    const className = text(name);
    if (!className) return null;

    const existing = await db.select().from(classes).where(eq(classes.name, className)).limit(1);
    if (existing[0]) {
        if (!existing[0].branchId && branchId) {
            const updated = await db
                .update(classes)
                .set({ branchId, updatedAt: new Date() })
                .where(eq(classes.id, existing[0].id))
                .returning();
            return updated[0];
        }
        return existing[0];
    }

    const inserted = await db.insert(classes).values({ name: className, branchId }).returning();
    return inserted[0];
};

const studentPayload = (body: Record<string, unknown>) => ({
    nis: text(body.nis),
    name: text(body.name),
    gender: normalizeGender(body.gender),
    placeOfBirth: optionalText(body.placeOfBirth),
    birthDate: parseDate(body.birthDate),
    address: optionalText(body.address),
    phone: optionalText(body.phone),
    guardianName: optionalText(body.guardianName),
    status: optionalText(body.status) ?? "active",
    centerId: toId(body.centerId),
    branchId: toId(body.branchId),
    classId: toId(body.classId)
});

const resolveStudentRelations = async (body: Record<string, unknown>) => {
    let centerId = toId(body.centerId);
    let branchId = toId(body.branchId);
    let classId = toId(body.classId);

    if (!centerId) {
        const center = await getOrCreateCenter(text(body.centerName));
        centerId = center?.id ?? null;
    }

    if (!branchId) {
        const branch = await getOrCreateBranch(text(body.branchName), centerId);
        branchId = branch?.id ?? null;
    }

    if (!classId) {
        const kelas = await getOrCreateClass(text(body.className), branchId);
        classId = kelas?.id ?? null;
    }

    return { centerId, branchId, classId };
};

const assertStudentPayload = (payload: ReturnType<typeof studentPayload>, res: Response) => {
    if (!payload.nis || !payload.name || !payload.gender) {
        res.status(400).json({ message: "NIS, nama siswa, dan jenis kelamin wajib diisi" });
        return false;
    }
    return true;
};

const handleError = (code: string, message: string, res: Response, error: unknown) => {
    console.error(code, error);
    return res.status(500).json({ message });
};

export const getStudentMeta = async (_: Request, res: Response) => {
    try {
        const [centerRows, branchRows, classRows] = await Promise.all([
            db.select().from(centers).orderBy(asc(centers.name)),
            db.select().from(branches).orderBy(asc(branches.name)),
            db.select().from(classes).orderBy(asc(classes.name))
        ]);

        const hierarchy = centerRows.map((center) => {
            const centerBranches = branchRows
                .filter((branch) => branch.centerId === center.id)
                .map((branch) => ({
                    ...branch,
                    classes: classRows.filter((classItem) => classItem.branchId === branch.id)
                }));

            return {
                ...center,
                branches: centerBranches
            };
        });

        const unassignedBranches = branchRows
            .filter((branch) => !branch.centerId)
            .map((branch) => ({
                ...branch,
                classes: classRows.filter((classItem) => classItem.branchId === branch.id)
            }));

        const unassignedClasses = classRows.filter((classItem) => !classItem.branchId);

        return res.json({
            centers: centerRows,
            branches: branchRows,
            classes: classRows,
            hierarchy,
            unassigned: {
                branches: unassignedBranches,
                classes: unassignedClasses
            },
            genders: [
                { label: "Laki-laki", value: "L" },
                { label: "Perempuan", value: "P" }
            ]
        });
    } catch (error) {
        return handleError("GET_STUDENT_META_ERROR", "Terjadi kesalahan saat mengambil master data siswa", res, error);
    }
};

export const listCenters = async (_: Request, res: Response) => {
    try {
        return res.json(await db.select().from(centers).orderBy(asc(centers.name)));
    } catch (error) {
        return handleError("LIST_CENTERS_ERROR", "Terjadi kesalahan saat mengambil pusat", res, error);
    }
};

export const createCenter = async (req: Request, res: Response) => {
    try {
        const name = text(req.body.name);
        if (!name) return res.status(400).json({ message: "Nama pusat wajib diisi" });

        const inserted = await db
            .insert(centers)
            .values({ name, code: optionalText(req.body.code), address: optionalText(req.body.address) })
            .returning();
        return res.status(201).json(inserted[0]);
    } catch (error) {
        return handleError("CREATE_CENTER_ERROR", "Terjadi kesalahan saat menambah pusat", res, error);
    }
};

export const updateCenter = async (req: Request, res: Response) => {
    try {
        const id = toId(req.params.id);
        const name = text(req.body.name);
        if (!id) return res.status(400).json({ message: "ID pusat tidak valid" });
        if (!name) return res.status(400).json({ message: "Nama pusat wajib diisi" });

        const updated = await db
            .update(centers)
            .set({
                name,
                code: optionalText(req.body.code),
                address: optionalText(req.body.address),
                updatedAt: new Date()
            })
            .where(eq(centers.id, id))
            .returning();

        return updated[0]
            ? res.json(updated[0])
            : res.status(404).json({ message: "Pusat tidak ditemukan" });
    } catch (error) {
        return handleError("UPDATE_CENTER_ERROR", "Terjadi kesalahan saat mengubah pusat", res, error);
    }
};

export const deleteCenter = async (req: Request, res: Response) => {
    try {
        const id = toId(req.params.id);
        if (!id) return res.status(400).json({ message: "ID pusat tidak valid" });

        const deleted = await db.delete(centers).where(eq(centers.id, id)).returning();
        return deleted[0]
            ? res.json({ message: "Pusat berhasil dihapus" })
            : res.status(404).json({ message: "Pusat tidak ditemukan" });
    } catch (error) {
        return handleError("DELETE_CENTER_ERROR", "Terjadi kesalahan saat menghapus pusat", res, error);
    }
};

export const listBranches = async (_: Request, res: Response) => {
    try {
        const rows = await db
            .select({
                id: branches.id,
                name: branches.name,
                code: branches.code,
                address: branches.address,
                centerId: branches.centerId,
                centerName: centers.name,
                createdAt: branches.createdAt,
                updatedAt: branches.updatedAt
            })
            .from(branches)
            .leftJoin(centers, eq(branches.centerId, centers.id))
            .orderBy(asc(branches.name));

        return res.json(
            rows.map((row) => ({
                id: row.id,
                name: row.name,
                code: row.code,
                address: row.address,
                center: row.centerId ? { id: row.centerId, name: row.centerName } : null,
                createdAt: row.createdAt,
                updatedAt: row.updatedAt
            }))
        );
    } catch (error) {
        return handleError("LIST_BRANCHES_ERROR", "Terjadi kesalahan saat mengambil cabang", res, error);
    }
};

export const createBranch = async (req: Request, res: Response) => {
    try {
        const name = text(req.body.name);
        if (!name) return res.status(400).json({ message: "Nama cabang wajib diisi" });

        const inserted = await db
            .insert(branches)
            .values({
                name,
                centerId: toId(req.body.centerId),
                code: optionalText(req.body.code),
                address: optionalText(req.body.address)
            })
            .returning();
        return res.status(201).json(inserted[0]);
    } catch (error) {
        return handleError("CREATE_BRANCH_ERROR", "Terjadi kesalahan saat menambah cabang", res, error);
    }
};

export const updateBranch = async (req: Request, res: Response) => {
    try {
        const id = toId(req.params.id);
        const name = text(req.body.name);
        if (!id) return res.status(400).json({ message: "ID cabang tidak valid" });
        if (!name) return res.status(400).json({ message: "Nama cabang wajib diisi" });

        const updated = await db
            .update(branches)
            .set({
                name,
                centerId: toId(req.body.centerId),
                code: optionalText(req.body.code),
                address: optionalText(req.body.address),
                updatedAt: new Date()
            })
            .where(eq(branches.id, id))
            .returning();

        return updated[0]
            ? res.json(updated[0])
            : res.status(404).json({ message: "Cabang tidak ditemukan" });
    } catch (error) {
        return handleError("UPDATE_BRANCH_ERROR", "Terjadi kesalahan saat mengubah cabang", res, error);
    }
};

export const deleteBranch = async (req: Request, res: Response) => {
    try {
        const id = toId(req.params.id);
        if (!id) return res.status(400).json({ message: "ID cabang tidak valid" });

        const deleted = await db.delete(branches).where(eq(branches.id, id)).returning();
        return deleted[0]
            ? res.json({ message: "Cabang berhasil dihapus" })
            : res.status(404).json({ message: "Cabang tidak ditemukan" });
    } catch (error) {
        return handleError("DELETE_BRANCH_ERROR", "Terjadi kesalahan saat menghapus cabang", res, error);
    }
};

export const listClasses = async (_: Request, res: Response) => {
    try {
        const rows = await db
            .select({
                id: classes.id,
                name: classes.name,
                level: classes.level,
                branchId: classes.branchId,
                branchName: branches.name,
                createdAt: classes.createdAt,
                updatedAt: classes.updatedAt
            })
            .from(classes)
            .leftJoin(branches, eq(classes.branchId, branches.id))
            .orderBy(asc(classes.name));

        return res.json(
            rows.map((row) => ({
                id: row.id,
                name: row.name,
                level: row.level,
                branch: row.branchId ? { id: row.branchId, name: row.branchName } : null,
                createdAt: row.createdAt,
                updatedAt: row.updatedAt
            }))
        );
    } catch (error) {
        return handleError("LIST_CLASSES_ERROR", "Terjadi kesalahan saat mengambil kelas", res, error);
    }
};

export const createClass = async (req: Request, res: Response) => {
    try {
        const name = text(req.body.name);
        if (!name) return res.status(400).json({ message: "Nama kelas wajib diisi" });

        const inserted = await db
            .insert(classes)
            .values({
                name,
                level: optionalText(req.body.level),
                branchId: toId(req.body.branchId)
            })
            .returning();
        return res.status(201).json(inserted[0]);
    } catch (error) {
        return handleError("CREATE_CLASS_ERROR", "Terjadi kesalahan saat menambah kelas", res, error);
    }
};

export const updateClass = async (req: Request, res: Response) => {
    try {
        const id = toId(req.params.id);
        const name = text(req.body.name);
        if (!id) return res.status(400).json({ message: "ID kelas tidak valid" });
        if (!name) return res.status(400).json({ message: "Nama kelas wajib diisi" });

        const updated = await db
            .update(classes)
            .set({
                name,
                level: optionalText(req.body.level),
                branchId: toId(req.body.branchId),
                updatedAt: new Date()
            })
            .where(eq(classes.id, id))
            .returning();

        return updated[0]
            ? res.json(updated[0])
            : res.status(404).json({ message: "Kelas tidak ditemukan" });
    } catch (error) {
        return handleError("UPDATE_CLASS_ERROR", "Terjadi kesalahan saat mengubah kelas", res, error);
    }
};

export const deleteClass = async (req: Request, res: Response) => {
    try {
        const id = toId(req.params.id);
        if (!id) return res.status(400).json({ message: "ID kelas tidak valid" });

        const deleted = await db.delete(classes).where(eq(classes.id, id)).returning();
        return deleted[0]
            ? res.json({ message: "Kelas berhasil dihapus" })
            : res.status(404).json({ message: "Kelas tidak ditemukan" });
    } catch (error) {
        return handleError("DELETE_CLASS_ERROR", "Terjadi kesalahan saat menghapus kelas", res, error);
    }
};

export const listStudents = async (req: Request, res: Response) => {
    try {
        const whereClause = buildStudentFilters(req);

        const rows = await db
            .select(studentSelect)
            .from(students)
            .leftJoin(centers, eq(students.centerId, centers.id))
            .leftJoin(branches, eq(students.branchId, branches.id))
            .leftJoin(classes, eq(students.classId, classes.id))
            .where(whereClause)
            .orderBy(desc(students.createdAt));

        const summaryRows = await db
            .select({
                gender: students.gender,
                total: sql<number>`count(*)::int`
            })
            .from(students)
            .where(whereClause)
            .groupBy(students.gender);

        const summary = { total: rows.length, male: 0, female: 0 };
        for (const item of summaryRows) {
            if (item.gender === "L") summary.male = item.total;
            if (item.gender === "P") summary.female = item.total;
        }

        return res.json({ data: rows.map(mapStudent), summary });
    } catch (error) {
        return handleError("LIST_STUDENTS_ERROR", "Terjadi kesalahan saat mengambil siswa", res, error);
    }
};

export const getStudentDetail = async (req: Request, res: Response) => {
    try {
        const id = toId(req.params.id);
        if (!id) return res.status(400).json({ message: "ID siswa tidak valid" });

        const rows = await db
            .select(studentSelect)
            .from(students)
            .leftJoin(centers, eq(students.centerId, centers.id))
            .leftJoin(branches, eq(students.branchId, branches.id))
            .leftJoin(classes, eq(students.classId, classes.id))
            .where(eq(students.id, id))
            .limit(1);

        return rows[0]
            ? res.json(mapStudent(rows[0]))
            : res.status(404).json({ message: "Siswa tidak ditemukan" });
    } catch (error) {
        return handleError("GET_STUDENT_DETAIL_ERROR", "Terjadi kesalahan saat mengambil detail siswa", res, error);
    }
};

export const createStudent = async (req: Request, res: Response) => {
    try {
        const relations = await resolveStudentRelations(req.body);
        const payload = {
            ...studentPayload(req.body),
            ...relations
        };
        if (!assertStudentPayload(payload, res)) return;

        const inserted = await db.insert(students).values(payload).returning();
        return res.status(201).json(inserted[0]);
    } catch (error) {
        return handleError("CREATE_STUDENT_ERROR", "Terjadi kesalahan saat menambah siswa", res, error);
    }
};

export const updateStudent = async (req: Request, res: Response) => {
    try {
        const id = toId(req.params.id);
        if (!id) return res.status(400).json({ message: "ID siswa tidak valid" });

        const relations = await resolveStudentRelations(req.body);
        const payload = {
            ...studentPayload(req.body),
            ...relations
        };
        if (!assertStudentPayload(payload, res)) return;

        const updated = await db
            .update(students)
            .set({ ...payload, updatedAt: new Date() })
            .where(eq(students.id, id))
            .returning();

        return updated[0]
            ? res.json(updated[0])
            : res.status(404).json({ message: "Siswa tidak ditemukan" });
    } catch (error) {
        return handleError("UPDATE_STUDENT_ERROR", "Terjadi kesalahan saat mengubah siswa", res, error);
    }
};

export const deleteStudent = async (req: Request, res: Response) => {
    try {
        const id = toId(req.params.id);
        if (!id) return res.status(400).json({ message: "ID siswa tidak valid" });

        const deleted = await db.delete(students).where(eq(students.id, id)).returning();
        return deleted[0]
            ? res.json({ message: "Siswa berhasil dihapus" })
            : res.status(404).json({ message: "Siswa tidak ditemukan" });
    } catch (error) {
        return handleError("DELETE_STUDENT_ERROR", "Terjadi kesalahan saat menghapus siswa", res, error);
    }
};

export const exportStudentsExcel = async (req: Request, res: Response) => {
    try {
        const whereClause = buildStudentFilters(req);
        const rows = await db
            .select({
                nis: students.nis,
                name: students.name,
                gender: students.gender,
                placeOfBirth: students.placeOfBirth,
                birthDate: students.birthDate,
                address: students.address,
                phone: students.phone,
                guardianName: students.guardianName,
                status: students.status,
                centerName: centers.name,
                branchName: branches.name,
                className: classes.name
            })
            .from(students)
            .leftJoin(centers, eq(students.centerId, centers.id))
            .leftJoin(branches, eq(students.branchId, branches.id))
            .leftJoin(classes, eq(students.classId, classes.id))
            .where(whereClause)
            .orderBy(asc(students.name));

        const workbook = XLSX.utils.book_new();
        const worksheet = XLSX.utils.json_to_sheet(
            rows.map((row) => ({
                NIS: row.nis,
                "Nama Siswa": row.name,
                "Jenis Kelamin": row.gender === "L" ? "Laki-laki" : "Perempuan",
                "Tempat Lahir": row.placeOfBirth ?? "",
                "Tanggal Lahir": row.birthDate ?? "",
                Alamat: row.address ?? "",
                "No HP": row.phone ?? "",
                "Nama Wali": row.guardianName ?? "",
                Status: row.status,
                Pusat: row.centerName ?? "",
                Cabang: row.branchName ?? "",
                Kelas: row.className ?? ""
            }))
        );
        XLSX.utils.book_append_sheet(workbook, worksheet, "Siswa");

        const fileBuffer = XLSX.write(workbook, { bookType: "xlsx", type: "buffer" });
        res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
        res.setHeader("Content-Disposition", 'attachment; filename="data-siswa.xlsx"');
        return res.send(fileBuffer);
    } catch (error) {
        return handleError("EXPORT_STUDENTS_EXCEL_ERROR", "Terjadi kesalahan saat export data siswa", res, error);
    }
};

export const importStudentsExcel = async (req: Request, res: Response) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: "File Excel wajib diunggah" });
        }

        const workbook = XLSX.read(req.file.buffer, { type: "buffer" });
        const sheet = workbook.Sheets[workbook.SheetNames[0]];
        if (!sheet) {
            return res.status(400).json({ message: "Sheet Excel tidak ditemukan" });
        }

        const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: "" });
        const result = {
            inserted: 0,
            updated: 0,
            skipped: 0,
            errors: [] as string[]
        };

        for (const [index, row] of rows.entries()) {
            const line = index + 2;
            const payload = {
                nis: text(row.NIS ?? row.nis),
                name: text(row["Nama Siswa"] ?? row.name),
                gender: normalizeGender(row["Jenis Kelamin"] ?? row.gender),
                placeOfBirth: optionalText(row["Tempat Lahir"] ?? row.placeOfBirth),
                birthDate: parseDate(row["Tanggal Lahir"] ?? row.birthDate),
                address: optionalText(row.Alamat ?? row.address),
                phone: optionalText(row["No HP"] ?? row.phone),
                guardianName: optionalText(row["Nama Wali"] ?? row.guardianName),
                status: optionalText(row.Status ?? row.status) ?? "active",
                centerId: null as number | null,
                branchId: null as number | null,
                classId: null as number | null
            };

            if (!payload.nis || !payload.name || !payload.gender) {
                result.skipped += 1;
                result.errors.push(`Baris ${line}: NIS, nama, atau jenis kelamin tidak valid`);
                continue;
            }

            const center = await getOrCreateCenter(text(row.Pusat ?? row.pusat));
            const branch = await getOrCreateBranch(text(row.Cabang ?? row.cabang), center?.id ?? null);
            const kelas = await getOrCreateClass(text(row.Kelas ?? row.kelas), branch?.id ?? null);

            payload.centerId = center?.id ?? null;
            payload.branchId = branch?.id ?? null;
            payload.classId = kelas?.id ?? null;

            const existing = await db.select().from(students).where(eq(students.nis, payload.nis)).limit(1);
            if (existing[0]) {
                await db
                    .update(students)
                    .set({ ...payload, updatedAt: new Date() })
                    .where(eq(students.id, existing[0].id));
                result.updated += 1;
                continue;
            }

            await db.insert(students).values(payload);
            result.inserted += 1;
        }

        return res.json({ message: "Import data siswa selesai", ...result });
    } catch (error) {
        return handleError("IMPORT_STUDENTS_EXCEL_ERROR", "Terjadi kesalahan saat import data siswa", res, error);
    }
};
