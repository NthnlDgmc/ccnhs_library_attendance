import express from "express";
import studentController from "../../controllers/admin/studentController.js";
import multer from "multer";

const router = express.Router();
const upload = multer({ dest: 'uploads/' });

router.get("/", studentController.getStudents);
router.get("/:id", studentController.getStudentById);
router.post("/", studentController.createStudent);
router.post("/bulk", upload.single('file'), studentController.bulkUploadStudents);  // Add this
router.put("/:id", studentController.updateStudent);
router.delete("/:id", studentController.deleteStudent);
router.get("/dashboard/:id_number", studentController.getDashboard);
router.get("/attendance-history/:id_number", studentController.getAttendanceHistory);
router.put("/change-password/:id_number", studentController.changePassword);
router.get("/profile/:id_number", studentController.getProfile);
router.put("/profile/:id_number", studentController.updateStudentProfile);

export default router;