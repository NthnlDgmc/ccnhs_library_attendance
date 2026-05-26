import express from 'express';
import attendanceController from '../../controllers/admin/attendanceController.js';

const router = express.Router();

router.get('/', attendanceController.getAttendance);
router.get('/today', attendanceController.getTodayAttendance);
router.get('/stats', attendanceController.getAttendanceStats);
router.get('/search/:id', attendanceController.searchStudent);
router.post('/', attendanceController.createAttendance);
router.delete('/:id', attendanceController.deleteAttendance);

export default router;