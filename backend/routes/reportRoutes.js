const express = require("express");
const db = require("../config/db");
const router = express.Router();

router.get("/summary", async (req, res) => {
    try {
        const [students] = await db.query("SELECT COUNT(*) AS totalStudents FROM students");
        const [rooms] = await db.query("SELECT COUNT(*) AS totalRooms FROM rooms");
        const [fees] = await db.query("SELECT COALESCE(SUM(paid_fee),0) AS feesCollected FROM students");
        const [complaints] = await db.query("SELECT COUNT(*) AS totalComplaints FROM complaints");
        res.json({
            success: true,
            data: {
                totalStudents: students[0].totalStudents,
                totalRooms: rooms[0].totalRooms,
                feesCollected: fees[0].feesCollected,
                totalComplaints: complaints[0].totalComplaints
            }
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Failed to load report summary"
        });
    }
});

router.get("/students", async (req, res) => {
    try {
        const [rows] = await db.query("SELECT * FROM students ORDER BY id DESC");
        res.json({ success: true, data: rows });
    } catch (error) {
        res.status(500).json({ success: false, message: "Failed to load student report" });
    }
});

router.get("/rooms", async (req, res) => {
    try {
        const [rows] = await db.query("SELECT * FROM rooms ORDER BY room_number");
        res.json({ success: true, data: rows });
    } catch (error) {
        res.status(500).json({ success: false, message: "Failed to load room report" });
    }
});

router.get("/fees", async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT id, name, roll_number, total_fee, paid_fee,
            (total_fee - paid_fee) AS pending_fee, status
            FROM students
            ORDER BY id DESC
        `);
        res.json({ success: true, data: rows });
    } catch (error) {
        res.status(500).json({ success: false, message: "Failed to load fee report" });
    }
});

router.get("/complaints", async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT id, student_id, student_name, title, category,
            priority, description, status, complaint_at
            FROM complaints
            ORDER BY complaint_at DESC
        `);
        res.json({ success: true, data: rows });
    } catch (error) {
        res.status(500).json({ success: false, message: "Failed to load complaint report" });
    }
});

router.get("/attendance", async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT student_id, student_name, attendance_date, status
            FROM attendance
            ORDER BY attendance_date DESC, student_name
        `);
        res.json({ success: true, data: rows });
    } catch (error) {
        res.status(500).json({ success: false, message: "Failed to load attendance report" });
    }
});

module.exports = router;