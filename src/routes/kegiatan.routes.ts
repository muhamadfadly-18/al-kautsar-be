import { Router } from "express";
import {
    getKegiatan,
    getKegiatanById,
    createKegiatan
} from "../controllers/kegiatan.controller";

const router = Router();

router.get("/", getKegiatan);
router.get("/:id", getKegiatanById);
router.post("/", createKegiatan);

export default router;
