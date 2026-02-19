import { Router } from "express";
import bannerRoutes from "./banner.routes";
import kegiatanRoutes from "./kegiatan.routes";

const router = Router();

router.use("/banners", bannerRoutes);
router.use("/kegiatan", kegiatanRoutes);

export default router;