import { Router } from "express";
import { loginAdmin, registerAdmin } from "../controllers/ppdb.controller";

const router = Router();

router.post("/login", loginAdmin);

export default router;
