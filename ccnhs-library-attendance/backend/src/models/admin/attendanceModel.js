import database from '../../config/database.js';

const attendanceModel = {
    getAllAttendance: async (filters = {}) => {
        let sql = `
            SELECT 
                id,
                id_number,
                first_name,
                last_name,
                year_level,
                strand,
                DATE_FORMAT(date, '%b %d, %Y') as date,
                TIME_FORMAT(time_in, '%h:%i %p') as time_in
            FROM attendance_logs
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
        
        sql += ` ORDER BY date DESC, time_in DESC`;
        
        return new Promise((resolve, reject) => {
            database.query(sql, values, (error, result) => {
                if (error) reject(error);
                else resolve(result);
            });
        });
    },
    
    getTodayAttendance: async () => {
        const sql = `
            SELECT 
                id,
                id_number,
                first_name,
                last_name,
                year_level,
                strand,
                date,
                TIME_FORMAT(time_in, '%h:%i %p') as time_in
            FROM attendance_logs
            WHERE date = CURDATE()
            ORDER BY time_in DESC
        `;
        
        return new Promise((resolve, reject) => {
            database.query(sql, (error, result) => {
                if (error) reject(error);
                else resolve(result);
            });
        });
    },
    
    checkTodayAttendance: async (id_number) => {
        const sql = `
            SELECT id FROM attendance_logs 
            WHERE id_number = ? AND date = CURDATE()
        `;
        
        return new Promise((resolve, reject) => {
            database.query(sql, [id_number], (error, result) => {
                if (error) reject(error);
                else resolve(result.length > 0);
            });
        });
    },
    
    getUniqueYears: async () => {
        const sql = `SELECT DISTINCT year_level FROM attendance_logs WHERE year_level IS NOT NULL ORDER BY year_level`;
        
        return new Promise((resolve, reject) => {
            database.query(sql, (error, result) => {
                if (error) reject(error);
                else resolve(result.map(y => y.year_level));
            });
        });
    },
    
    getUniqueStrands: async () => {
        const sql = `SELECT DISTINCT strand FROM attendance_logs WHERE strand IS NOT NULL AND strand != '' ORDER BY strand`;
        
        return new Promise((resolve, reject) => {
            database.query(sql, (error, result) => {
                if (error) reject(error);
                else resolve(result.map(s => s.strand));
            });
        });
    },
    
    getMostVisitedStrand: async () => {
        const sql = `
            SELECT 
                strand,
                COUNT(*) as count
            FROM attendance_logs
            WHERE strand IS NOT NULL AND strand != ''
            GROUP BY strand
            ORDER BY count DESC
            LIMIT 1
        `;
        
        return new Promise((resolve, reject) => {
            database.query(sql, (error, result) => {
                if (error) reject(error);
                else if (result.length > 0) {
                    resolve({ strand: result[0].strand, count: result[0].count });
                } else {
                    resolve(null);
                }
            });
        });
    },
    
    getTopStudentVisitor: async () => {
        const sql = `
            SELECT 
                CONCAT(first_name, ' ', last_name) as name,
                COUNT(*) as visits
            FROM attendance_logs
            GROUP BY id_number, first_name, last_name
            ORDER BY visits DESC
            LIMIT 1
        `;
        
        return new Promise((resolve, reject) => {
            database.query(sql, (error, result) => {
                if (error) reject(error);
                else if (result.length > 0) {
                    resolve({ name: result[0].name, visits: result[0].visits });
                } else {
                    resolve(null);
                }
            });
        });
    },
    
    getStudentsTodayCount: async () => {
        const sql = `
            SELECT COUNT(*) as count
            FROM attendance_logs
            WHERE date = CURDATE()
        `;
        
        return new Promise((resolve, reject) => {
            database.query(sql, (error, result) => {
                if (error) reject(error);
                else resolve(result[0]?.count || 0);
            });
        });
    },
    
    searchStudentById: async (id_number) => {
        const sql = `
            SELECT 
                id,
                id_number,
                first_name,
                last_name,
                year_level,
                strand,
                is_active
            FROM students
            WHERE id_number = ? AND is_active = 1
        `;
        
        return new Promise((resolve, reject) => {
            database.query(sql, [id_number], (error, result) => {
                if (error) reject(error);
                else resolve(result[0]);
            });
        });
    },
    
    createAttendance: async (attendanceData) => {
        const { id_number, first_name, last_name, year_level, strand, date, time_in } = attendanceData;
        
        const sql = `
            INSERT INTO attendance_logs (id_number, first_name, last_name, year_level, strand, date, time_in)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        `;
        
        return new Promise((resolve, reject) => {
            database.query(sql, [id_number, first_name, last_name, year_level, strand, date, time_in], (error, result) => {
                if (error) reject(error);
                else resolve(result.insertId);
            });
        });
    },
    
    deleteAttendance: async (id) => {
        const sql = `DELETE FROM attendance_logs WHERE id = ?`;
        
        return new Promise((resolve, reject) => {
            database.query(sql, [id], (error, result) => {
                if (error) reject(error);
                else resolve(result);
            });
        });
    }
};

export default attendanceModel;