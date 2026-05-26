import database from "../../config/database.js";

const adminValidators = {
    contactNumberExist: async (contactNumber, excludeId = null) => {
        let sql = `SELECT id FROM admin WHERE contact_number = ?`;
        const values = [contactNumber];
        
        if (excludeId) {
            sql += ` AND id != ?`;
            values.push(excludeId);
        }
        
        return new Promise((resolve, reject) => {
            database.query(sql, values, (error, result) => {
                if (error) reject(error);
                else resolve(result);
            });
        });
    },
    
    emailExist: async (email, excludeId = null) => {
        let sql = `SELECT id FROM admin WHERE email = ?`;
        const values = [email];
        
        if (excludeId) {
            sql += ` AND id != ?`;
            values.push(excludeId);
        }
        
        return new Promise((resolve, reject) => {
            database.query(sql, values, (error, result) => {
                if (error) reject(error);
                else resolve(result);
            });
        });
    },
    
    isValidEmail: (email) => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    },
    
    isStrongPassword: (password) => {
        const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{8,}$/;
        return passwordRegex.test(password);
    },
    
    validateSignup: (data) => {
        const errors = [];
        
        if (!data.contact_number || !data.contact_number.trim()) {
            errors.push('Contact number is required');
        }
        
        if (!data.email || !data.email.trim()) {
            errors.push('Email is required');
        } else if (!adminValidators.isValidEmail(data.email)) {
            errors.push('Invalid email format');
        }
        
        if (!data.first_name || !data.first_name.trim()) {
            errors.push('First name is required');
        }
        
        if (!data.last_name || !data.last_name.trim()) {
            errors.push('Last name is required');
        }
        
        if (!data.password || !data.password.trim()) {
            errors.push('Password is required');
        } else if (!adminValidators.isStrongPassword(data.password)) {
            errors.push('Password must be at least 8 characters with at least one letter and one number');
        }
        
        if (!data.confirm_password) {
            errors.push('Please confirm your password');
        } else if (data.password !== data.confirm_password) {
            errors.push('Passwords do not match');
        }
        
        return errors;
    },
    
    validateLogin: (data) => {
        const errors = [];
        
        if (!data.email || !data.email.trim()) {
            errors.push('Email is required');
        }
        
        if (!data.password || !data.password.trim()) {
            errors.push('Password is required');
        }
        
        return errors;
    }
};

export default adminValidators;