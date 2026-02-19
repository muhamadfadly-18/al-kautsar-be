import { Router } from "express";
import { getBanners, createBanner } from "../controllers/banner.controller";

const router = Router();

router.get("/", getBanners);
router.post("/", createBanner);

export default router;