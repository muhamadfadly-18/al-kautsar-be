import { Router } from "express";
import {
  createPpdb,
  getAllPpdb,
  getPpdbById,
  deletePpdb,
} from "../controllers/ppdb.controller";

const router = Router();

// CREATE
router.post("/", createPpdb);

// GET ALL
router.get("/", getAllPpdb);
router.get("/:id", getPpdbById);
router.delete("/:id", deletePpdb);

export default router;