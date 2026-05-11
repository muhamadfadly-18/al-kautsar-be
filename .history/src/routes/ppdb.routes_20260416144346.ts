import { Router } from "express";
import {  } from "../controllers/ppdb.controller";

const router = Router();

router.post("/login", loginAdmin);

export default router;
