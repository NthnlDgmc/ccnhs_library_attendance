import mysql from "mysql2";
import dotenv from "dotenv";

dotenv.config();

const database = mysql.createConnection({
    host: process.env.DB_HOST || "localhost",
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "ccnhs_library_system",
    port: process.env.DB_PORT || 3306,
});

database.connect((error) => {
    if (error) {
        console.log(`Database Connection Error: ${error}`);
        return;
    }
    console.log(`Database Connected. ThreadID: ${database.threadId}`);
});

export default database;