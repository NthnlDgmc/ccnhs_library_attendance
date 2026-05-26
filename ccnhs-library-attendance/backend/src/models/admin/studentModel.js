import database from "../../config/database.js";

const studentModel = {
    getAllStudents: async (filters = {}) => {
        let sql = `
            SELECT 
                id,
                id_number AS studentId,
                CONCAT(first_name, ' ', last_name) AS name,
                year_level AS year,
                strand,
                CASE WHEN is_active = 1 THEN 'Active' ELSE 'Inactive' END AS status,
                DATE_FORMAT(created_at, '%Y-%m-%d') AS regDate,
                first_name,
                last_name,
                id_number,
                year_level,
                is_active
            FROM students
            WHERE 1=1
        `;
        
        const values = [];
        
        if (filters.search) {
            sql += ` AND (id_number LIKE ? OR CONCAT(first_name, ' ', last_name) LIKE ?)`;
            const searchTerm = `%${filters.search}%`;
            values.push(searchTerm, searchTerm);
        }
        
        if (filters.year) {
            sql += ` AND year_level = ?`;
            values.push(filters.year);
        }
        
        if (filters.strand) {
            sql += ` AND strand = ?`;
            values.push(filters.strand);
        }
        
        if (filters.status) {
            if (filters.status === 'Active') {
                sql += ` AND is_active = 1`;
            } else if (filters.status === 'Inactive') {
                sql += ` AND is_active = 0`;
            }
        }
        
        sql += ` ORDER BY created_at DESC`;
        
        return new Promise((resolve, reject) => {
            database.query(sql, values, (error, result) => {
                if (error) reject(error);
                else resolve(result);
            });
        });
    },
    
    getUniqueYears: async () => {
        const sql = `SELECT DISTINCT year_level FROM students WHERE year_level IS NOT NULL ORDER BY year_level`;
        
        return new Promise((resolve, reject) => {
            database.query(sql, (error, result) => {
                if (error) reject(error);
                else resolve(result.map(y => y.year_level));
            });
        });
    },
    
    getUniqueStrands: async () => {
        const sql = `SELECT DISTINCT strand FROM students WHERE strand IS NOT NULL AND strand != '' ORDER BY strand`;
        
        return new Promise((resolve, reject) => {
            database.query(sql, (error, result) => {
                if (error) reject(error);
                else resolve(result.map(s => s.strand));
            });
        });
    },
    
    getUniqueStatuses: async () => {
        return ['Active', 'Inactive'];
    },
    
    getStudentById: async (id) => {
        const sql = `
            SELECT 
                id,
                id_number,
                first_name,
                last_name,
                year_level,
                strand,
                is_active,
                created_at
            FROM students 
            WHERE id = ?
        `;
        
        return new Promise((resolve, reject) => {
            database.query(sql, [id], (error, result) => {
                if (error) reject(error);
                else resolve(result[0]);
            });
        });
    },
    
    createStudent: async (studentData) => {
        const { id_number, first_name, last_name, year_level, strand, password, is_active = 1 } = studentData;
        
        const sql = `
            INSERT INTO students (id_number, first_name, last_name, year_level, strand, password, is_active, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, NOW())
        `;
        
        return new Promise((resolve, reject) => {
            database.query(sql, [id_number, first_name, last_name, year_level, strand, password, is_active], (error, result) => {
                if (error) reject(error);
                else resolve(result.insertId);
            });
        });
    },
    
    updateStudent: async (id, studentData) => {
        const { id_number, first_name, last_name, year_level, strand, is_active, password } = studentData;
        
        let sql = `
            UPDATE students 
            SET 
                id_number = ?,
                first_name = ?,
                last_name = ?,
                year_level = ?,
                strand = ?,
                is_active = ?
        `;
        
        const values = [id_number, first_name, last_name, year_level, strand, is_active];
        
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
    
    deleteStudent: async (id) => {
        const sql = `DELETE FROM students WHERE id = ?`;
        
        return new Promise((resolve, reject) => {
            database.query(sql, [id], (error, result) => {
                if (error) reject(error);
                else resolve(result);
            });
        });
    },

    getStudentByIdNumber: async (id_number) => {
        const sql = `
            SELECT 
                id,
                id_number,
                first_name,
                last_name,
                year_level,
                strand,
                password,
                is_active,
                DATE_FORMAT(created_at, '%Y-%m-%d') AS created_at
            FROM students 
            WHERE id_number = ?
        `;
        
        return new Promise((resolve, reject) => {
            database.query(sql, [id_number], (error, result) => {
                if (error) reject(error);
                else resolve(result[0]);
            });
        });
    },
    
    getStudentStats: async (id_number) => {
        const sql = `
            SELECT 
                COUNT(*) as total_visits,
                COUNT(DISTINCT date) as attendance_days,
                MAX(date) as last_visit_date,
                DATE_FORMAT(MAX(time_in), '%h:%i %p') as last_visit_time
            FROM attendance_logs 
            WHERE id_number = ?
        `;
        
        return new Promise((resolve, reject) => {
            database.query(sql, [id_number], (error, result) => {
                if (error) reject(error);
                else resolve(result[0]);
            });
        });
    },
    
    getStudentAttendance: async (id_number, limit = null) => {
        let sql = `
            SELECT 
                id,
                id_number,
                first_name,
                last_name,
                year_level,
                strand,
                date,
                time_in,
                DATE_FORMAT(date, '%b %d, %Y') as formatted_date,
                TIME_FORMAT(time_in, '%h:%i %p') as formatted_time
            FROM attendance_logs 
            WHERE id_number = ?
            ORDER BY date DESC, time_in DESC
        `;
        
        if (limit) {
            sql += ` LIMIT ?`;
            return new Promise((resolve, reject) => {
                database.query(sql, [id_number, limit], (error, result) => {
                    if (error) reject(error);
                    else resolve(result);
                });
            });
        }
        
        return new Promise((resolve, reject) => {
            database.query(sql, [id_number], (error, result) => {
                if (error) reject(error);
                else resolve(result);
            });
        });
    },
    
    getTodayAttendanceStatus: async (id_number) => {
        const sql = `
            SELECT 
                id,
                time_in,
                DATE_FORMAT(date, '%b %d, %Y') as date,
                TIME_FORMAT(time_in, '%h:%i %p') as time_in_formatted
            FROM attendance_logs 
            WHERE id_number = ? AND date = CURDATE()
        `;
        
        return new Promise((resolve, reject) => {
            database.query(sql, [id_number], (error, result) => {
                if (error) reject(error);
                else resolve(result[0]);
            });
        });
    },
    
    isStudentActive: async (id_number) => {
        const sql = `SELECT is_active FROM students WHERE id_number = ?`;
        
        return new Promise((resolve, reject) => {
            database.query(sql, [id_number], (error, result) => {
                if (error) reject(error);
                else resolve(result[0]?.is_active === 1);
            });
        });
    },
    
    getTotalVisits: async (id_number) => {
        const sql = `SELECT COUNT(*) as count FROM attendance_logs WHERE id_number = ?`;
        
        return new Promise((resolve, reject) => {
            database.query(sql, [id_number], (error, result) => {
                if (error) reject(error);
                else resolve(result[0]?.count || 0);
            });
        });
    },

    updatePassword: async (id_number, hashedPassword) => {
        const sql = `UPDATE students SET password = ? WHERE id_number = ?`;
        
        return new Promise((resolve, reject) => {
            database.query(sql, [hashedPassword, id_number], (error, result) => {
                if (error) {
                    console.error('Update password error:', error);
                    reject(error);
                } else {
                    resolve(result);
                }
            });
        });
    },

    updateStudentProfile: async (id_number, updateData) => {
        const { first_name, last_name, year_level, strand } = updateData;
        
        const sql = `
            UPDATE students 
            SET 
                first_name = ?,
                last_name = ?,
                year_level = ?,
                strand = ?
            WHERE id_number = ?
        `;
        
        return new Promise((resolve, reject) => {
            database.query(sql, [first_name, last_name, year_level, strand, id_number], (error, result) => {
                if (error) {
                    console.error('Update student profile error:', error);
                    reject(error);
                } else {
                    resolve(result);
                }
            });
        });
    }
};

export default studentModel;