import express from "express";
import adminController from "../../controllers/admin/adminController.js";

const router = express.Router();

router.post("/signup", adminController.signup);
router.post("/login", adminController.login);
router.get("/", adminController.getAllAdmins);
router.get("/:id", adminController.getAdminById);
router.put("/:id", adminController.updateAdmin);
router.delete("/:id", adminController.deleteAdmin);

router.put("/change-password/:contact_number", adminController.changePassword);
router.get("/profile/:contact_number", adminController.getProfile);
router.put("/profile/:contact_number", adminController.updateProfile);

export default router;