import { Router } from "express";
import bannerRoutes from "./banner.routes";
import kegiatanRoutes from "./kegiatan.routes";
import authRoutes from "./auth.routes";
import contentRoutes from "./content.routes";
import studentRoutes from "./student.routes";

const router = Router();

router.use("/auth", authRoutes);
// router.use("/banners", bannerRoutes);
// router.use("/kegiatan", kegiatanRoutes);
router.use("/content", contentRoutes);
router.use("/students", studentRoutes);
router.use('/ppdb',ppdbRoutes)

export default router;
