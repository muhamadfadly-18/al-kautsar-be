import { Router } from "express";
import { loginAdmin, registerAdmin } from "../controllers/auth.controller";

const router = Router();

router.post("/", registerAdmin);
router.post("/login", loginAdmin);

export default router;
