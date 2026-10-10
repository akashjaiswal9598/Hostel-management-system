const express = require("express");
const db = require("../config/db");
const router = express.Router();

router.get("/summary", async (req, res) => {
    try {
        const [students] = await db.query("SELECT COUNT(*) AS totalStudents FROM students");
        const [rooms] = await db.query("SELECT COUNT(*) AS totalRooms FROM rooms");
        const [occupied] = await db.query("SELECT COALESCE(SUM(occupied_beds),0) AS occupiedBeds FROM rooms");
        const [pending] = await db.query("SELECT COALESCE(SUM(GREATEST(total_fee - paid_fee, 0)),0) AS pendingFees FROM students");
        res.json({
            success: true,
            data: {
                totalStudents: students[0].totalStudents,
                totalRooms: rooms[0].totalRooms,
                occupiedBeds: occupied[0].occupiedBeds,
                pendingFees: pending[0].pendingFees
            }
        });
    } catch (error) {
        console.error("Dashboard summary error:", error);
        res.status(500).json({
            success: false,
            message: "Failed to load dashboard summary"
        });
    }
});

router.get("/students", async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT id, name, course, room, status
            FROM students
            ORDER BY id DESC
            LIMIT 5
        `);
        res.json({ success: true, data: rows });
    } catch (error) {
        console.error("Dashboard students error:", error);
        res.status(500).json({
            success: false,
            message: "Failed to load recent students"
        });
    }
});

router.get("/complaints", async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT id, student_name, title, category, priority, status, complaint_at
            FROM complaints
            ORDER BY complaint_at DESC
            LIMIT 5
        `);
        res.json({ success: true, data: rows });
    } catch (error) {
        console.error("Dashboard complaints error:", error);
        res.status(500).json({
            success: false,
            message: "Failed to load recent complaints"
        });
    }
});
router.get("/notices", async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT id, title, category, notice_date, expiry_date, priority
            FROM notices
            ORDER BY notice_date DESC, id DESC
            LIMIT 5
        `);
        res.json({
            success: true,
            data: rows
        });
    } catch (error) {
        console.error("Dashboard notices error:", error);
        res.status(500).json({
            success: false,
            message: "Failed to load recent notices"
        });
    }
});

module.exports = router;