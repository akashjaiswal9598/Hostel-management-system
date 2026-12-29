const path = require("path");
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const db = require("./config/db");
const studentRoutes = require("./routes/studentRoutes");
const roomRoutes = require("./routes/roomRoutes");
const feeRoutes = require("./routes/feeRoutes");
const complaintRoutes = require("./routes/complaintRoutes");
const attendanceRoutes = require("./routes/attendanceRoutes");
const noticeRoutes = require("./routes/noticeRoutes");
const reportRoutes = require("./routes/reportRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const messRoutes = require("./routes/messRoutes");
const authRoutes = require("./routes/authRoutes");
const studentPortalRoutes = require("./routes/studentPortalRoutes");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/students", studentRoutes);
app.use("/api/rooms", roomRoutes);
app.use("/api/fees", feeRoutes);
app.use("/api/complaints", complaintRoutes);
app.use("/api/attendance", attendanceRoutes);
app.use("/api/notices",noticeRoutes);
app.use("/api/reports",reportRoutes);
app.use("/api/dashboard",dashboardRoutes);
app.use("/api/mess", messRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/student-portal", studentPortalRoutes);

const root = path.join(__dirname, "..");
app.use("/frontend", express.static(path.join(root, "frontend")));
app.use("/css", express.static(path.join(root, "css")));
app.use("/js", express.static(path.join(root, "js")));

app.get("/", (req, res) => res.redirect("/frontend/login.html"));

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});