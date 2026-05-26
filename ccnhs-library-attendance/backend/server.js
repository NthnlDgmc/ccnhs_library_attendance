import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import database from "./src/config/database.js";
import attendanceRoutes from './src/routes/admin/attendanceRoutes.js';
import studentRoutes from "./src/routes/admin/studentRoutes.js";
import adminRoutes from "./src/routes/admin/adminRoutes.js";
import authRoutes from "./src/routes/authRoutes.js";

dotenv.config();

const app = express();

app.use(cors({
    origin: "*",
    methods: ["POST", "GET", "PUT", "PATCH", "DELETE"]
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api/attendance", attendanceRoutes);
app.use("/api/student", studentRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/auth", authRoutes);

const SERVER_PORT = process.env.SERVER_PORT ?? 3000;

app.listen(SERVER_PORT, (error) => {
    if (!error) {
        database;
        console.log(`Listening to PORT: ${SERVER_PORT}`);
        return;
    }

    console.log(error);
});