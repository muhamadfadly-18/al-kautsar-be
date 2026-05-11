import { Router } from "express";
import {
  createPpdb,
  getAllPpdb,
  getPpdbById,
  deletePpdb,
} from "../controllers/ppdb.controller";

export const ppdbRoutes = router;

// CREATE
router.post("/", createPpdb);

// GET ALL
router.get("/", getAllPpdb);

// GET BY ID
router.get("/:id", getPpdbById);

// DELETE
router.delete("/:id", deletePpdb);

export default router;