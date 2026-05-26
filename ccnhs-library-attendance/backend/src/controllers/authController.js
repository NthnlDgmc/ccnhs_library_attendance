import AdminModel from "../models/admin/adminModel.js";
import StudentModel from "../models/admin/studentModel.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const authController = {
    // Admin Login
    adminLogin: async (req, res) => {
        try {
            const { email, password } = req.body;

            console.log('🔐 Admin Login Attempt:', email);

            if (!email || !password) {
                return res.status(400).json({
                    success: false,
                    message: 'Email and Password are required'
                });
            }

            const admin = await AdminModel.getAdminByEmailWithPassword(email.trim().toLowerCase());

            if (!admin) {
                console.log('❌ Admin not found:', email);
                return res.status(401).json({
                    success: false,
                    message: 'Invalid email or password'
                });
            }

            const isPasswordValid = await bcrypt.compare(password, admin.password);

            if (!isPasswordValid) {
                console.log('❌ Invalid password for admin:', email);
                return res.status(401).json({
                    success: false,
                    message: 'Invalid email or password'
                });
            }

            const token = jwt.sign(
                {
                    id: admin.id,
                    id_number: admin.id_number,
                    email: admin.email,
                    name: `${admin.first_name} ${admin.last_name}`,
                    role: 'admin'
                },
                process.env.JWT_SECRET || 'your-secret-key',
                { expiresIn: '24h' }
            );

            delete admin.password;

            console.log('✅ Admin login successful:', admin.email);

            res.json({
                success: true,
                role: 'admin',
                message: 'Admin login successful',
                token: token,
                data: admin
            });

        } catch (error) {
            console.error('Admin login error:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error'
            });
        }
    },

    // Student Login
    studentLogin: async (req, res) => {
        try {
            const { id_number, password } = req.body;

            console.log('🔐 Student Login Attempt:', id_number);

            if (!id_number || !password) {
                return res.status(400).json({
                    success: false,
                    message: 'ID Number and Password are required'
                });
            }

            const student = await StudentModel.getStudentByIdNumber(id_number.trim());

            if (!student) {
                console.log('❌ Student not found:', id_number);
                return res.status(401).json({
                    success: false,
                    message: 'Invalid ID Number or Password'
                });
            }

            if (student.is_active !== 1) {
                console.log('❌ Student account inactive:', id_number);
                return res.status(403).json({
                    success: false,
                    message: 'Your account is inactive. Please contact the administrator.'
                });
            }

            const isPasswordValid = await bcrypt.compare(password, student.password);

            if (!isPasswordValid) {
                console.log('❌ Invalid password for student:', id_number);
                return res.status(401).json({
                    success: false,
                    message: 'Invalid ID Number or Password'
                });
            }

            const token = jwt.sign(
                {
                    id: student.id,
                    id_number: student.id_number,
                    name: `${student.first_name} ${student.last_name}`,
                    first_name: student.first_name,
                    last_name: student.last_name,
                    year_level: student.year_level,
                    strand: student.strand,
                    role: 'student'
                },
                process.env.JWT_SECRET || 'your-secret-key',
                { expiresIn: '24h' }
            );

            delete student.password;

            console.log('✅ Student login successful:', student.id_number);

            res.json({
                success: true,
                role: 'student',
                message: 'Student login successful',
                token: token,
                data: student
            });

        } catch (error) {
            console.error('Student login error:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error'
            });
        }
    },

    // Verify Token
    verifyToken: async (req, res) => {
        try {
            const token = req.headers.authorization?.split(' ')[1];

            if (!token) {
                return res.status(401).json({
                    success: false,
                    message: 'No token provided'
                });
            }

            const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');

            res.json({
                success: true,
                valid: true,
                data: decoded
            });
        } catch (error) {
            res.status(401).json({
                success: false,
                message: 'Invalid token'
            });
        }
    },

    // Logout
    logout: async (req, res) => {
        res.json({
            success: true,
            message: 'Logged out successfully'
        });
    }
};

export default authController;