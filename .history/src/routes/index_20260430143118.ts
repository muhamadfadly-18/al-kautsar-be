import { Router } from "express";
import adminRoutes from "./admin.routes";
import authRoutes from "./auth.routes";
import contentRoutes from "./content.routes";
import organizationRoutes from "./organization.routes";
import studentRoutes from "./student.routes";
import ppdbRoutes from './ppdb.routes';

const router = Router();

router.use("/admins", adminRoutes);
router.use("/auth", authRoutes);

router.use("/content", contentRoutes);
router.use("/organizations", organizationRoutes);
router.use("/students", studentRoutes);
router.use("/ppdb", ppdbRoutes);

export default router;
