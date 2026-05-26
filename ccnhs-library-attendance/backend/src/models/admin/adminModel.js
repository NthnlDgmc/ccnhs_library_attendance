import database from "../../config/database.js";

const adminModel = {
    createAdmin: async (adminData) => {
        const { contact_number, email, first_name, last_name, password } = adminData;
        
        const sql = `
            INSERT INTO admin (contact_number, email, first_name, last_name, password, created_at)
            VALUES (?, ?, ?, ?, ?, NOW())
        `;
        
        return new Promise((resolve, reject) => {
            database.query(sql, [contact_number, email, first_name, last_name, password], (error, result) => {
                if (error) reject(error);
                else resolve(result.insertId);
            });
        });
    },
    
    getAdminByEmailWithPassword: async (email) => {
        const sql = `SELECT * FROM admin WHERE email = ?`;
        
        return new Promise((resolve, reject) => {
            database.query(sql, [email], (error, result) => {
                if (error) reject(error);
                else resolve(result[0]);
            });
        });
    },
    
    getAdminByContactNumber: async (contact_number) => {
        const sql = `SELECT * FROM admin WHERE contact_number = ?`;
        
        return new Promise((resolve, reject) => {
            database.query(sql, [contact_number], (error, result) => {
                if (error) reject(error);
                else resolve(result[0]);
            });
        });
    },
    
    getAdminByContactNumberWithPassword: async (contact_number) => {
        const sql = `SELECT * FROM admin WHERE contact_number = ?`;
        
        return new Promise((resolve, reject) => {
            database.query(sql, [contact_number], (error, result) => {
                if (error) reject(error);
                else resolve(result[0]);
            });
        });
    },
    
    getAllAdmins: async (filters = {}) => {
        let sql = `
            SELECT 
                id,
                contact_number,
                email,
                first_name,
                last_name,
                DATE_FORMAT(created_at, '%Y-%m-%d') as created_at
            FROM admin
            WHERE 1=1
        `;
        
        const values = [];
        
        if (filters.search) {
            sql += ` AND (contact_number LIKE ? OR CONCAT(first_name, ' ', last_name) LIKE ? OR email LIKE ?)`;
            const searchTerm = `%${filters.search}%`;
            values.push(searchTerm, searchTerm, searchTerm);
        }
        
        sql += ` ORDER BY created_at DESC`;
        
        return new Promise((resolve, reject) => {
            database.query(sql, values, (error, result) => {
                if (error) reject(error);
                else resolve(result);
            });
        });
    },
    
    getAdminById: async (id) => {
        const sql = `
            SELECT 
                id,
                contact_number,
                email,
                first_name,
                last_name,
                created_at
            FROM admin 
            WHERE id = ?
        `;
        
        return new Promise((resolve, reject) => {
            database.query(sql, [id], (error, result) => {
                if (error) reject(error);
                else resolve(result[0]);
            });
        });
    },
    
    updateAdmin: async (id, adminData) => {
        const { contact_number, email, first_name, last_name, password } = adminData;
        
        let sql = `
            UPDATE admin 
            SET 
                contact_number = ?,
                email = ?,
                first_name = ?,
                last_name = ?
        `;
        
        const values = [contact_number, email, first_name, last_name];
        
        if (password) {
            sql += `, password = ?`;
            values.push(password);
        }
        
        sql += ` WHERE id = ?`;
        values.push(id);
        
        return new Promise((resolve, reject) => {
            database.query(sql, values, (error, result) => {
                if (error) reject(error);
                else resolve(result);
            });
        });
    },
    
    updateAdminPassword: async (contact_number, hashedPassword) => {
        const sql = `UPDATE admin SET password = ? WHERE contact_number = ?`;
        
        return new Promise((resolve, reject) => {
            database.query(sql, [hashedPassword, contact_number], (error, result) => {
                if (error) reject(error);
                else resolve(result);
            });
        });
    },
    
    updateAdminProfile: async (old_contact_number, new_contact_number, email, first_name, last_name) => {
        const sql = `
            UPDATE admin 
            SET 
                contact_number = ?,
                email = ?,
                first_name = ?,
                last_name = ?
            WHERE contact_number = ?
        `;
        
        return new Promise((resolve, reject) => {
            database.query(sql, [new_contact_number, email, first_name, last_name, old_contact_number], (error, result) => {
                if (error) reject(error);
                else resolve(result);
            });
        });
    },
    
    deleteAdmin: async (id) => {
        const sql = `DELETE FROM admin WHERE id = ?`;
        
        return new Promise((resolve, reject) => {
            database.query(sql, [id], (error, result) => {
                if (error) reject(error);
                else resolve(result);
            });
        });
    },
    
    countAdmins: async () => {
        const sql = `SELECT COUNT(*) as count FROM admin`;
        
        return new Promise((resolve, reject) => {
            database.query(sql, (error, result) => {
                if (error) reject(error);
                else resolve(result[0].count);
            });
        });
    }
};

export default adminModel;