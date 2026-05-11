import { Router } from "express";
import {
    createAdmin,
    deleteAdmin,
    getAdminDetail,
    listAdmins,
    updateAdmin
} from "../controllers/admin.controller";

const router = Router();

router.get("/", listAdmins);
router.get("/:id", getAdminDetail);
router.post("/", createAdmin);
router.put("/:id", updateAdmin);
router.delete("/:id", deleteAdmin);

export default router;
