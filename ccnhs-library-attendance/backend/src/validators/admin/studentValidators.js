import database from "../../config/database.js";

const studentValidators = {
    idNumberExist: async (id_number, excludeId = null) => {
        let sql = `SELECT id FROM students WHERE id_number = ?`;
        const values = [id_number];
        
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
    }
};

export default studentValidators;