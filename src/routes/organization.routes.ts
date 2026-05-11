import { Router } from "express";
import {
    createOrganization,
    deleteOrganization,
    getOrganizationContent,
    getOrganizationDetail,
    updateOrganization
} from "../controllers/organization.controller";

const router = Router();

router.get("/", getOrganizationContent);
router.get("/:id", getOrganizationDetail);
router.post("/", createOrganization);
router.put("/", updateOrganization);
router.put("/:id", updateOrganization);
router.delete("/:id", deleteOrganization);

export default router;
