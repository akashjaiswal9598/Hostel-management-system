const express = require("express");
const router = express.Router();
const db = require("../config/db");

router.get("/:id/attendance", async (req, res) => {
    try {
        const [rows] = await db.query(`
SELECT id,student_id,student_name,attendance_date,status
FROM attendance
WHERE student_id=?
ORDER BY attendance_date DESC
`, [req.params.id]);
        res.json({ success: true, attendance: rows });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Failed to fetch attendance" });
    }
});

router.get("/:id/complaints", async (req, res) => {
    try {
        const [rows] = await db.query(`
SELECT id,student_id,student_name,title,category,priority,description,status,complaint_at
FROM complaints
WHERE student_id=?
ORDER BY id DESC
`, [req.params.id]);
        res.json({ success: true, complaints: rows });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Failed to fetch complaints" });
    }
});

router.post("/:id/complaints", async (req, res) => {
    try {
        const { title, category, priority, description } = req.body;
        if (!title || !category || !description) {
            return res.status(400).json({ success: false, message: "Please fill all required fields" });
        }
        const [students] = await db.query(
            "SELECT id,name FROM students WHERE id=?",
            [req.params.id]
        );
        if (students.length === 0) {
            return res.status(404).json({ success: false, message: "Student not found" });
        }
        const student = students[0];
        const [result] = await db.query(`
INSERT INTO complaints
(student_id,student_name,title,category,priority,description,status)
VALUES(?,?,?,?,?,?,?)
`, [
            student.id,
            student.name,
            title,
            category,
            priority || "Medium",
            description,
            "Pending"
        ]);
        res.status(201).json({
            success: true,
            message: "Complaint submitted successfully",
            complaintId: result.insertId
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Failed to submit complaint" });
    }
});

router.get("/:id/fees", async (req, res) => {
    try {
        const [rows] = await db.query(`
SELECT id,name,roll_number,total_fee,paid_fee,status
FROM students
WHERE id=?
`, [req.params.id]);
        if (rows.length === 0) {
            return res.status(404).json({ success: false, message: "Student not found" });
        }
        const student = rows[0];
        const total = Number(student.total_fee || 0);
        const paid = Number(student.paid_fee || 0);
        res.json({
            success: true,
            fees: {
                totalFee: total,
                paidFee: paid,
                pendingFee: total - paid,
                status: student.status
            }
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Failed to fetch fees" });
    }
});

module.exports = router;