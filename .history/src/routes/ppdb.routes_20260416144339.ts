import { Router } from "express";
import { loginAdmin, registerAdmin } from "../controllers/";

const router = Router();

router.post("/login", loginAdmin);

export default router;
