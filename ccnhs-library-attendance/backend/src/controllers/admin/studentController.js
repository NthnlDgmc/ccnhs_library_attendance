import StudentModel from "../../models/admin/studentModel.js";
import studentValidators from "../../validators/admin/studentValidators.js";
import bcrypt from "bcryptjs";
import fs from "fs";
import csv from "csv-parser";

const studentController = {
    getStudents: async (req, res) => {
        try {
            const { search, year, strand, status } = req.query;
            
            const filters = {
                search: search || '',
                year: year || '',
                strand: strand || '',
                status: status || ''
            };
            
            const students = await StudentModel.getAllStudents(filters);
            const uniqueYears = await StudentModel.getUniqueYears();
            const uniqueStrands = await StudentModel.getUniqueStrands();
            const uniqueStatuses = await StudentModel.getUniqueStatuses();
            
            res.json({
                success: true,
                data: students,
                filters: {
                    years: uniqueYears,
                    strands: uniqueStrands,
                    statuses: uniqueStatuses
                }
            });
        } catch (error) {
            console.error('Error fetching students:', error);
            res.status(500).json({ 
                success: false, 
                error: 'Failed to fetch students' 
            });
        }
    },
    
    getStudentById: async (req, res) => {
        try {
            const { id } = req.params;
            const student = await StudentModel.getStudentById(id);
            
            if (!student) {
                return res.status(404).json({ 
                    success: false, 
                    error: 'Student not found' 
                });
            }
            
            res.json({
                success: true,
                data: student
            });
        } catch (error) {
            console.error('Error fetching student:', error);
            res.status(500).json({ 
                success: false, 
                error: 'Failed to fetch student' 
            });
        }
    },
    
    createStudent: async (req, res) => {
        try {
            const { id_number, first_name, last_name, year_level, strand, password, is_active } = req.body;
            
            if (!id_number || !first_name || !last_name || !password) {
                return res.status(400).json({ 
                    success: false, 
                    error: 'Missing required fields' 
                });
            }
            
            const idNumberExist = await studentValidators.idNumberExist(id_number);
            
            if (idNumberExist.length > 0) {
                return res.status(409).json({ 
                    success: false, 
                    error: 'Student ID number already exists' 
                });
            }
            
            const hashedPassword = await bcrypt.hash(password, 10);
            
            const studentId = await StudentModel.createStudent({
                id_number,
                first_name,
                last_name,
                year_level: year_level || null,
                strand: strand || null,
                password: hashedPassword,
                is_active: is_active !== undefined ? is_active : 1
            });
            
            if (studentId) {
                res.status(201).json({
                    success: true,
                    message: 'Student created successfully',
                    data: { id: studentId }
                });
                return;
            }
            
            throw new Error('Failed to create student');
        } catch (error) {
            console.error('Error creating student:', error);
            res.status(500).json({ 
                success: false, 
                error: `Error: ${error.message}` 
            });
        }
    },
    
    bulkUploadStudents: async (req, res) => {
        try {
            if (!req.file) {
                return res.status(400).json({
                    success: false,
                    error: 'No file uploaded'
                });
            }

            const results = [];
            const errors = [];
            let successCount = 0;

            fs.createReadStream(req.file.path)
                .pipe(csv())
                .on('data', (data) => results.push(data))
                .on('end', async () => {
                    for (const row of results) {
                        try {
                            const { id_number, first_name, last_name, year_level, strand, password } = row;
                            
                            if (!id_number || !first_name || !last_name || !password) {
                                errors.push(`Missing required fields for row: ${JSON.stringify(row)}`);
                                continue;
                            }
                            
                            if (password.length < 8) {
                                errors.push(`Password for ${id_number} must be at least 8 characters`);
                                continue;
                            }
                            
                            const idNumberExist = await studentValidators.idNumberExist(id_number);
                            if (idNumberExist.length > 0) {
                                errors.push(`Student ID ${id_number} already exists`);
                                continue;
                            }
                            
                            const hashedPassword = await bcrypt.hash(password, 10);
                            
                            await StudentModel.createStudent({
                                id_number: id_number.trim(),
                                first_name: first_name.trim(),
                                last_name: last_name.trim(),
                                year_level: year_level || null,
                                strand: strand || null,
                                password: hashedPassword,
                                is_active: 1
                            });
                            
                            successCount++;
                        } catch (error) {
                            errors.push(`Error processing ${row.id_number}: ${error.message}`);
                        }
                    }
                    
                    fs.unlinkSync(req.file.path);
                    
                    if (successCount > 0) {
                        res.json({
                            success: true,
                            message: `Bulk upload completed: ${successCount} students added, ${errors.length} errors`,
                            data: {
                                success_count: successCount,
                                error_count: errors.length,
                                errors: errors
                            }
                        });
                    } else {
                        res.status(400).json({
                            success: false,
                            error: `No students were added. ${errors.length} errors found.`,
                            data: {
                                errors: errors
                            }
                        });
                    }
                });
        } catch (error) {
            console.error('Error in bulk upload:', error);
            if (req.file && fs.existsSync(req.file.path)) {
                fs.unlinkSync(req.file.path);
            }
            res.status(500).json({
                success: false,
                error: 'Failed to process bulk upload'
            });
        }
    },
    
    updateStudent: async (req, res) => {
        try {
            const { id } = req.params;
            const { id_number, first_name, last_name, year_level, strand, is_active, password } = req.body;
            
            if (!id_number || !first_name || !last_name) {
                return res.status(400).json({ 
                    success: false, 
                    error: 'ID Number, First Name, and Last Name are required' 
                });
            }
            
            const existingStudent = await StudentModel.getStudentById(id);
            
            if (!existingStudent) {
                return res.status(404).json({ 
                    success: false, 
                    error: 'Student not found' 
                });
            }
            
            if (id_number !== existingStudent.id_number) {
                const idNumberExist = await studentValidators.idNumberExist(id_number, id);
                
                if (idNumberExist.length > 0) {
                    return res.status(409).json({ 
                        success: false, 
                        error: 'Student ID number already exists' 
                    });
                }
            }
            
            const updateData = {
                id_number: id_number.trim(),
                first_name: first_name.trim(),
                last_name: last_name.trim(),
                year_level: year_level ? year_level.trim() : null,
                strand: strand ? strand.trim() : null,
                is_active: is_active !== undefined ? parseInt(is_active) : existingStudent.is_active
            };
            
            if (password && password.trim()) {
                updateData.password = await bcrypt.hash(password.trim(), 10);
            }
            
            const result = await StudentModel.updateStudent(id, updateData);
            
            if (result.affectedRows === 1) {
                res.json({
                    success: true,
                    message: 'Student updated successfully'
                });
                return;
            } else {
                res.status(404).json({ 
                    success: false, 
                    error: 'Student not found or no changes made' 
                });
                return;
            }
        } catch (error) {
            console.error('Error updating student:', error);
            res.status(500).json({ 
                success: false, 
                error: `Error: ${error.message}` 
            });
        }
    },
    
    deleteStudent: async (req, res) => {
        try {
            const { id } = req.params;
            
            const result = await StudentModel.deleteStudent(id);
            
            if (result.affectedRows === 1) {
                res.json({
                    success: true,
                    message: 'Student deleted successfully'
                });
                return;
            } else {
                res.status(404).json({ 
                    success: false, 
                    error: 'Student not found' 
                });
                return;
            }
        } catch (error) {
            console.error('Error deleting student:', error);
            res.status(500).json({ 
                success: false, 
                error: `Error: ${error.message}` 
            });
        }
    },

    getDashboard: async (req, res) => {
        try {
            const { id_number } = req.params;
            
            if (!id_number) {
                return res.status(400).json({
                    success: false,
                    message: 'Student ID is required'
                });
            }
            
            const student = await StudentModel.getStudentByIdNumber(id_number);
            
            if (!student) {
                return res.status(404).json({
                    success: false,
                    message: 'Student not found'
                });
            }
            
            const stats = await StudentModel.getStudentStats(id_number);
            const recentAttendance = await StudentModel.getStudentAttendance(id_number, 5);
            const todayAttendance = await StudentModel.getTodayAttendanceStatus(id_number);
            
            res.json({
                success: true,
                data: {
                    student: {
                        id: student.id,
                        id_number: student.id_number,
                        first_name: student.first_name,
                        last_name: student.last_name,
                        year_level: student.year_level,
                        strand: student.strand,
                        is_active: student.is_active,
                        created_at: student.created_at
                    },
                    stats: {
                        total_visits: stats?.total_visits || 0,
                        attendance_days: stats?.attendance_days || 0,
                        last_visit_date: stats?.last_visit_date,
                        last_visit_time: stats?.last_visit_time
                    },
                    today_attendance: todayAttendance || null,
                    recent_attendance: recentAttendance || []
                }
            });
        } catch (error) {
            console.error('Error fetching student dashboard:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error'
            });
        }
    },
    
    getAttendanceHistory: async (req, res) => {
        try {
            const { id_number } = req.params;
            const { month, year } = req.query;
            
            if (!id_number) {
                return res.status(400).json({
                    success: false,
                    message: 'Student ID is required'
                });
            }
            
            let attendance = await StudentModel.getStudentAttendance(id_number);
            
            if (month && year) {
                attendance = attendance.filter(record => {
                    const recordDate = new Date(record.date);
                    return recordDate.getMonth() + 1 === parseInt(month) && 
                           recordDate.getFullYear() === parseInt(year);
                });
            }
            
            res.json({
                success: true,
                data: attendance,
                total: attendance.length
            });
        } catch (error) {
            console.error('Error fetching attendance history:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error'
            });
        }
    },

    changePassword: async (req, res) => {
        try {
            const { id_number } = req.params;
            const { current_password, new_password } = req.body;
            
            if (!current_password || !new_password) {
                return res.status(400).json({
                    success: false,
                    message: 'Current password and new password are required'
                });
            }
            
            if (new_password.length < 8) {
                return res.status(400).json({
                    success: false,
                    message: 'New password must be at least 8 characters'
                });
            }
            
            if (new_password.length > 72) {
                return res.status(400).json({
                    success: false,
                    message: 'New password must not exceed 72 characters'
                });
            }
            
            const student = await StudentModel.getStudentByIdNumber(id_number);
            
            if (!student) {
                return res.status(404).json({
                    success: false,
                    message: 'Student not found'
                });
            }
            
            const isPasswordValid = await bcrypt.compare(current_password, student.password);
            
            if (!isPasswordValid) {
                return res.status(401).json({
                    success: false,
                    message: 'Current password is incorrect'
                });
            }
            
            if (current_password === new_password) {
                return res.status(400).json({
                    success: false,
                    message: 'New password must be different from current password'
                });
            }
            
            const hashedPassword = await bcrypt.hash(new_password, 10);
            const result = await StudentModel.updatePassword(id_number, hashedPassword);
            
            if (result && result.affectedRows === 1) {
                res.json({
                    success: true,
                    message: 'Password changed successfully'
                });
            } else {
                res.status(500).json({
                    success: false,
                    message: 'Failed to change password'
                });
            }
        } catch (error) {
            console.error('Error changing password:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error'
            });
        }
    },

    getProfile: async (req, res) => {
        try {
            const { id_number } = req.params;
            
            if (!id_number) {
                return res.status(400).json({
                    success: false,
                    message: 'Student ID is required'
                });
            }
            
            const student = await StudentModel.getStudentByIdNumber(id_number);
            
            if (!student) {
                return res.status(404).json({
                    success: false,
                    message: 'Student not found'
                });
            }
            
            const stats = await StudentModel.getStudentStats(id_number);
            
            res.json({
                success: true,
                data: {
                    id_number: student.id_number,
                    first_name: student.first_name,
                    last_name: student.last_name,
                    year_level: student.year_level,
                    strand: student.strand,
                    is_active: student.is_active === 1,
                    created_at: student.created_at,
                    total_visits: stats?.total_visits || 0,
                    attendance_days: stats?.attendance_days || 0
                }
            });
        } catch (error) {
            console.error('Error fetching profile:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error'
            });
        }
    },

    updateStudentProfile: async (req, res) => {
        try {
            const { id_number } = req.params;
            const { first_name, last_name, year_level, strand } = req.body;
            
            if (!first_name || !last_name) {
                return res.status(400).json({
                    success: false,
                    message: 'First name and last name are required'
                });
            }
            
            const result = await StudentModel.updateStudentProfile(id_number, {
                first_name: first_name.trim(),
                last_name: last_name.trim(),
                year_level: year_level || null,
                strand: strand || null
            });
            
            if (result.affectedRows === 1) {
                res.json({
                    success: true,
                    message: 'Profile updated successfully'
                });
            } else {
                res.status(404).json({
                    success: false,
                    message: 'Student not found or no changes made'
                });
            }
        } catch (error) {
            console.error('Error updating student profile:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error'
            });
        }
    }
};

export default studentController;