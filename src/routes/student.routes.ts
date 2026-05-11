import { Router } from "express";
import {
    createBranch,
    createCenter,
    createClass,
    createStudent,
    deleteBranch,
    deleteCenter,
    deleteClass,
    deleteStudent,
    exportStudentsExcel,
    getStudentDetail,
    getStudentMeta,
    importStudentsExcel,
    listBranches,
    listCenters,
    listClasses,
    listStudents,
    studentImportUpload,
    updateBranch,
    updateCenter,
    updateClass,
    updateStudent
} from "../controllers/student.controller";

const router = Router();

router.get("/meta", getStudentMeta);

router.get("/centers", listCenters);
router.post("/centers", createCenter);
router.put("/centers/:id", updateCenter);
router.delete("/centers/:id", deleteCenter);

router.get("/branches", listBranches);
router.post("/branches", createBranch);
router.put("/branches/:id", updateBranch);
router.delete("/branches/:id", deleteBranch);

router.get("/classes", listClasses);
router.post("/classes", createClass);
router.put("/classes/:id", updateClass);
router.delete("/classes/:id", deleteClass);

router.get("/export/excel", exportStudentsExcel);
router.post("/import/excel", studentImportUpload.single("file"), importStudentsExcel);

router.get("/", listStudents);
router.get("/:id", getStudentDetail);
router.post("/", createStudent);
router.put("/:id", updateStudent);
router.delete("/:id", deleteStudent);

export default router;
