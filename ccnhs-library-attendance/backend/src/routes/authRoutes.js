import express from "express";
import authController from "../controllers/authController.js";

const router = express.Router();

// Separate login endpoints
router.post("/admin/login", authController.adminLogin);
router.post("/student/login", authController.studentLogin);

// Common endpoints
router.post("/verify", authController.verifyToken);
router.post("/logout", authController.logout);

export default router;