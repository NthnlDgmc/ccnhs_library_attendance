import AdminModel from "../../models/admin/adminModel.js";
import adminValidators from "../../validators/admin/adminValidators.js";
import bcrypt from "bcryptjs";

const adminController = {
    signup: async (req, res) => {
        try {
            const { contact_number, email, first_name, last_name, password, confirm_password } = req.body;
            
            const validationErrors = adminValidators.validateSignup({
                contact_number, email, first_name, last_name, password, confirm_password
            });
            
            if (validationErrors.length > 0) {
                return res.status(400).json({
                    success: false,
                    errors: validationErrors
                });
            }
            
            const hashedPassword = await bcrypt.hash(password, 10);
            
            const adminId = await AdminModel.createAdmin({
                contact_number: contact_number.trim(),
                email: email.trim().toLowerCase(),
                first_name: first_name.trim(),
                last_name: last_name.trim(),
                password: hashedPassword
            });
            
            if (adminId) {
                res.status(201).json({
                    success: true,
                    message: 'Admin account created successfully',
                    data: { id: adminId }
                });
                return;
            }
            
            throw new Error('Failed to create admin account');
        } catch (error) {
            console.error('Error in signup:', error);
            
            if (error.code === 'ER_DUP_ENTRY') {
                if (error.sqlMessage.includes('contact_number')) {
                    return res.status(409).json({
                        success: false,
                        errors: ['Contact number already exists']
                    });
                }
                if (error.sqlMessage.includes('email')) {
                    return res.status(409).json({
                        success: false,
                        errors: ['Email already registered']
                    });
                }
            }
            
            res.status(500).json({
                success: false,
                errors: ['Internal server error']
            });
        }
    },
    
    login: async (req, res) => {
        try {
            const { email, password } = req.body;
            
            const validationErrors = adminValidators.validateLogin({ email, password });
            
            if (validationErrors.length > 0) {
                return res.status(400).json({
                    success: false,
                    errors: validationErrors
                });
            }
            
            const admin = await AdminModel.getAdminByEmailWithPassword(email.trim().toLowerCase());
            
            if (!admin) {
                return res.status(401).json({
                    success: false,
                    errors: ['Invalid email or password']
                });
            }
            
            const isPasswordValid = await bcrypt.compare(password, admin.password);
            
            if (!isPasswordValid) {
                return res.status(401).json({
                    success: false,
                    errors: ['Invalid email or password']
                });
            }
            
            delete admin.password;
            
            res.json({
                success: true,
                message: 'Login successful',
                data: admin
            });
        } catch (error) {
            console.error('Error in login:', error);
            res.status(500).json({
                success: false,
                errors: ['Internal server error']
            });
        }
    },
    
    getAllAdmins: async (req, res) => {
        try {
            const { search } = req.query;
            
            const filters = {
                search: search || ''
            };
            
            const admins = await AdminModel.getAllAdmins(filters);
            
            res.json({
                success: true,
                data: admins
            });
        } catch (error) {
            console.error('Error fetching admins:', error);
            res.status(500).json({
                success: false,
                error: 'Failed to fetch admins'
            });
        }
    },
    
    getAdminById: async (req, res) => {
        try {
            const { id } = req.params;
            const admin = await AdminModel.getAdminById(id);
            
            if (!admin) {
                return res.status(404).json({
                    success: false,
                    error: 'Admin not found'
                });
            }
            
            res.json({
                success: true,
                data: admin
            });
        } catch (error) {
            console.error('Error fetching admin:', error);
            res.status(500).json({
                success: false,
                error: 'Failed to fetch admin'
            });
        }
    },
    
    updateAdmin: async (req, res) => {
        try {
            const { id } = req.params;
            const { contact_number, email, first_name, last_name, password } = req.body;
            
            if (!contact_number || !email || !first_name || !last_name) {
                return res.status(400).json({
                    success: false,
                    error: 'Contact Number, Email, First Name, and Last Name are required'
                });
            }
            
            if (!adminValidators.isValidEmail(email)) {
                return res.status(400).json({
                    success: false,
                    error: 'Invalid email format'
                });
            }
            
            const existingAdmin = await AdminModel.getAdminById(id);
            if (!existingAdmin) {
                return res.status(404).json({
                    success: false,
                    error: 'Admin not found'
                });
            }
            
            if (contact_number !== existingAdmin.contact_number) {
                const contactExist = await adminValidators.contactNumberExist(contact_number);
                if (contactExist.length > 0) {
                    return res.status(409).json({
                        success: false,
                        error: 'Contact number already exists'
                    });
                }
            }
            
            if (email.toLowerCase() !== existingAdmin.email) {
                const emailExist = await adminValidators.emailExist(email.toLowerCase());
                if (emailExist.length > 0) {
                    return res.status(409).json({
                        success: false,
                        error: 'Email already exists'
                    });
                }
            }
            
            const updateData = {
                contact_number: contact_number.trim(),
                email: email.trim().toLowerCase(),
                first_name: first_name.trim(),
                last_name: last_name.trim()
            };
            
            if (password && password.trim()) {
                if (password.length < 8) {
                    return res.status(400).json({
                        success: false,
                        error: 'Password must be at least 8 characters'
                    });
                }
                updateData.password = await bcrypt.hash(password.trim(), 10);
            }
            
            const result = await AdminModel.updateAdmin(id, updateData);
            
            if (result.affectedRows === 1) {
                res.json({
                    success: true,
                    message: 'Admin updated successfully'
                });
                return;
            } else {
                res.status(404).json({
                    success: false,
                    error: 'Admin not found or no changes made'
                });
                return;
            }
        } catch (error) {
            console.error('Error updating admin:', error);
            res.status(500).json({
                success: false,
                error: `Error: ${error.message}`
            });
        }
    },
    
    deleteAdmin: async (req, res) => {
        try {
            const { id } = req.params;
            
            const adminCount = await AdminModel.countAdmins();
            if (adminCount <= 1) {
                return res.status(400).json({
                    success: false,
                    error: 'Cannot delete the last admin account'
                });
            }
            
            const result = await AdminModel.deleteAdmin(id);
            
            if (result.affectedRows === 1) {
                res.json({
                    success: true,
                    message: 'Admin deleted successfully'
                });
                return;
            } else {
                res.status(404).json({
                    success: false,
                    error: 'Admin not found'
                });
                return;
            }
        } catch (error) {
            console.error('Error deleting admin:', error);
            res.status(500).json({
                success: false,
                error: `Error: ${error.message}`
            });
        }
    },

    changePassword: async (req, res) => {
        try {
            const { contact_number } = req.params;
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
            
            const admin = await AdminModel.getAdminByContactNumberWithPassword(contact_number);
            
            if (!admin) {
                return res.status(404).json({
                    success: false,
                    message: 'Admin not found'
                });
            }
            
            const isPasswordValid = await bcrypt.compare(current_password, admin.password);
            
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
            const result = await AdminModel.updateAdminPassword(contact_number, hashedPassword);
            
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
            const { contact_number } = req.params;
            
            if (!contact_number) {
                return res.status(400).json({
                    success: false,
                    message: 'Contact number is required'
                });
            }
            
            const admin = await AdminModel.getAdminByContactNumber(contact_number);
            
            if (!admin) {
                return res.status(404).json({
                    success: false,
                    message: 'Admin not found'
                });
            }
            
            res.json({
                success: true,
                data: admin
            });
        } catch (error) {
            console.error('Error fetching profile:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error'
            });
        }
    },

    updateProfile: async (req, res) => {
        try {
            const { contact_number } = req.params;
            const { contact_number: new_contact_number, email, first_name, last_name } = req.body;
            
            if (!new_contact_number || !email || !first_name || !last_name) {
                return res.status(400).json({
                    success: false,
                    message: 'Contact Number, Email, First Name, and Last Name are required'
                });
            }
            
            if (!adminValidators.isValidEmail(email)) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid email format'
                });
            }
            
            const existingAdmin = await AdminModel.getAdminByContactNumber(contact_number);
            
            if (!existingAdmin) {
                return res.status(404).json({
                    success: false,
                    message: 'Admin not found'
                });
            }
            
            if (new_contact_number !== contact_number) {
                const contactExist = await adminValidators.contactNumberExist(new_contact_number);
                if (contactExist.length > 0) {
                    return res.status(409).json({
                        success: false,
                        message: 'Contact number already exists'
                    });
                }
            }
            
            if (email.toLowerCase() !== existingAdmin.email) {
                const emailExist = await adminValidators.emailExist(email.toLowerCase());
                if (emailExist.length > 0) {
                    return res.status(409).json({
                        success: false,
                        message: 'Email already exists'
                    });
                }
            }
            
            const result = await AdminModel.updateAdminProfile(
                contact_number,
                new_contact_number.trim(),
                email.trim().toLowerCase(),
                first_name.trim(),
                last_name.trim()
            );
            
            if (result.affectedRows === 1) {
                res.json({
                    success: true,
                    message: 'Profile updated successfully'
                });
            } else {
                res.status(404).json({
                    success: false,
                    message: 'Admin not found or no changes made'
                });
            }
        } catch (error) {
            console.error('Error updating profile:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error'
            });
        }
    }
};

export default adminController;