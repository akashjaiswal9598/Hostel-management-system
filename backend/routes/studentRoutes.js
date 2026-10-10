const express = require("express");
const router = express.Router();
const db = require("../config/db");

// ==========================================
// UPDATE ROOM OCCUPIED BEDS
// ==========================================

async function updateRoomBeds() {
    await db.query(`
        UPDATE rooms r
        SET occupied_beds = (
            SELECT COUNT(*)
            FROM students s
            WHERE s.room = r.room_number
            AND s.status = 'Active'
        )
    `);
}


// ==========================================
// GET ALL STUDENTS
// ==========================================

router.get("/", async (req, res) => {
    try {
        const [students] = await db.query(
            "SELECT * FROM students ORDER BY id DESC"
        );

        res.json({
            success: true,
            data: students
        });

    } catch (error) {
        console.error("Get students error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch students"
        });
    }
});


// ==========================================
// GET SINGLE STUDENT
// ==========================================

router.get("/:id", async (req, res) => {
    try {
        const [students] = await db.query(
            "SELECT * FROM students WHERE id = ?",
            [req.params.id]
        );

        if (students.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Student not found"
            });
        }

        res.json({
            success: true,
            data: students[0]
        });

    } catch (error) {
        console.error("Get student error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch student"
        });
    }
});


// ==========================================
// ADD STUDENT
// ==========================================

router.post("/", async (req, res) => {
    try {
        const {
            name,
            roll_number,
            phone,
            email,
            course,
            year,
            room,
            bed,
            total_fee,
            paid_fee,
            status
        } = req.body;

        const [result] = await db.query(
            `INSERT INTO students
            (name, roll_number, phone, email, course, year, room, bed, total_fee, paid_fee, status)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                name,
                roll_number,
                phone,
                email,
                course,
                year,
                room,
                bed,
                total_fee || 0,
                paid_fee || 0,
                status || "Active"
            ]
        );

        // Update room occupied beds
        await updateRoomBeds();

        res.status(201).json({
            success: true,
            message: "Student added successfully",
            studentId: result.insertId
        });

    } catch (error) {
        console.error("Add student error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to add student"
        });
    }
});


// ==========================================
// UPDATE STUDENT
// ==========================================

router.put("/:id", async (req, res) => {
    try {
        const {
            name,
            roll_number,
            phone,
            email,
            course,
            year,
            room,
            bed,
            total_fee,
            paid_fee,
            status
        } = req.body;

        const [result] = await db.query(
            `UPDATE students SET
            name = ?,
            roll_number = ?,
            phone = ?,
            email = ?,
            course = ?,
            year = ?,
            room = ?,
            bed = ?,
            total_fee = ?,
            paid_fee = ?,
            status = ?
            WHERE id = ?`,
            [
                name,
                roll_number,
                phone,
                email,
                course,
                year,
                room,
                bed,
                total_fee || 0,
                paid_fee || 0,
                status || "Active",
                req.params.id
            ]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Student not found"
            });
        }

        // Update room occupied beds
        await updateRoomBeds();

        res.json({
            success: true,
            message: "Student updated successfully"
        });

    } catch (error) {
        console.error("Update student error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to update student"
        });
    }
});


// ==========================================
// DELETE STUDENT
// ==========================================

router.delete("/:id", async (req, res) => {
    try {
        const [result] = await db.query(
            "DELETE FROM students WHERE id = ?",
            [req.params.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Student not found"
            });
        }

        // Update room occupied beds
        await updateRoomBeds();

        res.json({
            success: true,
            message: "Student deleted successfully"
        });

    } catch (error) {
        console.error("Delete student error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to delete student"
        });
    }
});


module.exports = router;