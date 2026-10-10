const express = require("express");
const router = express.Router();
const db = require("../config/db");

// ==========================================
// GET ALL ATTENDANCE
// GET /api/attendance
// ==========================================
router.get("/", async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT
                id,
                student_id,
                student_name,
                DATE_FORMAT(attendance_date, '%Y-%m-%d') AS attendance_date,
                status,
                created_at
            FROM attendance
            ORDER BY attendance_date DESC, id DESC
        `);

        res.json({
            success: true,
            attendance: rows
        });
    } catch (error) {
        console.error("Get attendance error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch attendance",
            error: error.message
        });
    }
});

// ==========================================
// GET ATTENDANCE BY DATE
// GET /api/attendance/date/:date
// ==========================================
router.get("/date/:date", async (req, res) => {
    try {
        const { date } = req.params;

        const [rows] = await db.query(
            `
            SELECT
                id,
                student_id,
                student_name,
                DATE_FORMAT(attendance_date, '%Y-%m-%d') AS attendance_date,
                status,
                created_at
            FROM attendance
            WHERE attendance_date = ?
            ORDER BY student_name ASC
            `,
            [date]
        );

        res.json({
            success: true,
            attendance: rows
        });
    } catch (error) {
        console.error("Get attendance by date error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch attendance",
            error: error.message
        });
    }
});

// ==========================================
// GET SINGLE ATTENDANCE
// GET /api/attendance/:id
// ==========================================
router.get("/:id", async (req, res) => {
    try {
        const { id } = req.params;

        const [rows] = await db.query(
            `
            SELECT
                id,
                student_id,
                student_name,
                DATE_FORMAT(attendance_date, '%Y-%m-%d') AS attendance_date,
                status,
                created_at
            FROM attendance
            WHERE id = ?
            `,
            [id]
        );

        if (rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Attendance record not found"
            });
        }

        res.json({
            success: true,
            attendance: rows[0]
        });
    } catch (error) {
        console.error("Get single attendance error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch attendance",
            error: error.message
        });
    }
});

// ==========================================
// ADD / UPDATE ATTENDANCE
// POST /api/attendance
// ==========================================
router.post("/", async (req, res) => {
    try {
        const {
            student_id,
            attendance_date,
            status
        } = req.body;

        if (!student_id || !attendance_date || !status) {
            return res.status(400).json({
                success: false,
                message: "Please provide student, date and status"
            });
        }

        if (status !== "Present" && status !== "Absent") {
            return res.status(400).json({
                success: false,
                message: "Status must be Present or Absent"
            });
        }

        // ==========================================
        // Check Student
        // ==========================================
        const [students] = await db.query(
            `
            SELECT
                id,
                name
            FROM students
            WHERE id = ?
            `,
            [student_id]
        );

        if (students.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Student not found"
            });
        }

        const studentName = students[0].name;

        // ==========================================
        // Check Existing Attendance
        // ==========================================
        const [existing] = await db.query(
            `
            SELECT
                id,
                status
            FROM attendance
            WHERE student_id = ?
            AND attendance_date = ?
            LIMIT 1
            `,
            [
                student_id,
                attendance_date
            ]
        );

        // ==========================================
        // Already Exists → UPDATE
        // ==========================================
        if (existing.length > 0) {
            const attendanceId = existing[0].id;

            await db.query(
                `
                UPDATE attendance
                SET
                    student_name = ?,
                    status = ?
                WHERE id = ?
                `,
                [
                    studentName,
                    status,
                    attendanceId
                ]
            );

            return res.json({
                success: true,
                message: "Attendance updated successfully",
                attendanceId: attendanceId,
                action: "updated"
            });
        }

        // ==========================================
        // New Attendance → INSERT
        // ==========================================
        const [result] = await db.query(
            `
            INSERT INTO attendance
            (
                student_id,
                student_name,
                attendance_date,
                status
            )
            VALUES (?, ?, ?, ?)
            `,
            [
                student_id,
                studentName,
                attendance_date,
                status
            ]
        );

        res.status(201).json({
            success: true,
            message: "Attendance added successfully",
            attendanceId: result.insertId,
            action: "created"
        });

    } catch (error) {
        console.error("Save attendance error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to save attendance",
            error: error.message
        });
    }
});

// ==========================================
// UPDATE ATTENDANCE
// PUT /api/attendance/:id
// ==========================================
router.put("/:id", async (req, res) => {
    try {
        const { id } = req.params;

        const {
            student_id,
            attendance_date,
            status
        } = req.body;

        if (!student_id || !attendance_date || !status) {
            return res.status(400).json({
                success: false,
                message: "Please provide student, date and status"
            });
        }

        if (status !== "Present" && status !== "Absent") {
            return res.status(400).json({
                success: false,
                message: "Status must be Present or Absent"
            });
        }

        // ==========================================
        // Check Attendance Record
        // ==========================================
        const [existing] = await db.query(
            `
            SELECT id
            FROM attendance
            WHERE id = ?
            `,
            [id]
        );

        if (existing.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Attendance record not found"
            });
        }

        // ==========================================
        // Check Student
        // ==========================================
        const [students] = await db.query(
            `
            SELECT
                id,
                name
            FROM students
            WHERE id = ?
            `,
            [student_id]
        );

        if (students.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Student not found"
            });
        }

        const studentName = students[0].name;

        // ==========================================
        // Update
        // ==========================================
        await db.query(
            `
            UPDATE attendance
            SET
                student_id = ?,
                student_name = ?,
                attendance_date = ?,
                status = ?
            WHERE id = ?
            `,
            [
                student_id,
                studentName,
                attendance_date,
                status,
                id
            ]
        );

        res.json({
            success: true,
            message: "Attendance updated successfully",
            attendanceId: Number(id)
        });

    } catch (error) {
        console.error("Update attendance error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to update attendance",
            error: error.message
        });
    }
});

// ==========================================
// DELETE ATTENDANCE
// DELETE /api/attendance/:id
// ==========================================
router.delete("/:id", async (req, res) => {
    try {
        const { id } = req.params;

        const [result] = await db.query(
            `
            DELETE FROM attendance
            WHERE id = ?
            `,
            [id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Attendance record not found"
            });
        }

        res.json({
            success: true,
            message: "Attendance deleted successfully"
        });

    } catch (error) {
        console.error("Delete attendance error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to delete attendance",
            error: error.message
        });
    }
});

module.exports = router;