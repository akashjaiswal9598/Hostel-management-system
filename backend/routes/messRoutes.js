const express = require("express");
const db = require("../config/db");
const router = express.Router();

// ===============================
// MESS MENU
// ===============================
router.get("/menu", async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT
                id,
                DATE_FORMAT(menu_date, '%Y-%m-%d') AS menu_date,
                meal_type,
                items,
                TIME_FORMAT(start_time, '%H:%i') AS start_time,
                TIME_FORMAT(end_time, '%H:%i') AS end_time
            FROM mess_menu
            ORDER BY menu_date DESC,
            FIELD(meal_type, 'Breakfast', 'Lunch', 'Dinner')
        `);
        res.json({ success: true, data: rows });
    } catch (error) {
        console.error("Mess menu error:", error);
        res.status(500).json({
            success: false,
            message: "Failed to load mess menu"
        });
    }
});

router.post("/menu", async (req, res) => {
    try {
        const { menu_date, meal_type, items, start_time, end_time } = req.body;
        if (!menu_date || !meal_type || !items) {
            return res.status(400).json({
                success: false,
                message: "Date, meal type and items are required"
            });
        }
        const validMeals = ["Breakfast", "Lunch", "Dinner"];
        if (!validMeals.includes(meal_type)) {
            return res.status(400).json({
                success: false,
                message: "Invalid meal type"
            });
        }
        const [result] = await db.query(`
            INSERT INTO mess_menu
            (menu_date, meal_type, items, start_time, end_time)
            VALUES (?, ?, ?, ?, ?)
        `, [
            menu_date,
            meal_type,
            items.trim(),
            start_time || null,
            end_time || null
        ]);
        res.status(201).json({
            success: true,
            message: "Menu added successfully",
            id: result.insertId
        });
    } catch (error) {
        if (error.code === "ER_DUP_ENTRY") {
            return res.status(400).json({
                success: false,
                message: "Menu for this meal already exists on this date"
            });
        }
        console.error("Add menu error:", error);
        res.status(500).json({
            success: false,
            message: "Failed to add menu"
        });
    }
});

router.put("/menu/:id", async (req, res) => {
    try {
        const { menu_date, meal_type, items, start_time, end_time } = req.body;
        if (!menu_date || !meal_type || !items) {
            return res.status(400).json({
                success: false,
                message: "Date, meal type and items are required"
            });
        }
        const validMeals = ["Breakfast", "Lunch", "Dinner"];
        if (!validMeals.includes(meal_type)) {
            return res.status(400).json({
                success: false,
                message: "Invalid meal type"
            });
        }
        const [result] = await db.query(`
            UPDATE mess_menu
            SET menu_date = ?,
                meal_type = ?,
                items = ?,
                start_time = ?,
                end_time = ?
            WHERE id = ?
        `, [
            menu_date,
            meal_type,
            items.trim(),
            start_time || null,
            end_time || null,
            req.params.id
        ]);
        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Menu not found"
            });
        }
        res.json({
            success: true,
            message: "Menu updated successfully"
        });
    } catch (error) {
        if (error.code === "ER_DUP_ENTRY") {
            return res.status(400).json({
                success: false,
                message: "Menu for this meal already exists on this date"
            });
        }
        console.error("Update menu error:", error);
        res.status(500).json({
            success: false,
            message: "Failed to update menu"
        });
    }
});

router.delete("/menu/:id", async (req, res) => {
    try {
        const [result] = await db.query(
            "DELETE FROM mess_menu WHERE id = ?",
            [req.params.id]
        );
        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Menu not found"
            });
        }
        res.json({
            success: true,
            message: "Menu deleted successfully"
        });
    } catch (error) {
        console.error("Delete menu error:", error);
        res.status(500).json({
            success: false,
            message: "Failed to delete menu"
        });
    }
});

// ===============================
// MESS ATTENDANCE
// ===============================
router.get("/attendance", async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT
                id,
                student_id,
                student_name,
                DATE_FORMAT(meal_date, '%Y-%m-%d') AS meal_date,
                meal_type,
                taken
            FROM mess_attendance
            ORDER BY meal_date DESC, student_name ASC
        `);
        res.json({ success: true, data: rows });
    } catch (error) {
        console.error("Mess attendance error:", error);
        res.status(500).json({
            success: false,
            message: "Failed to load mess attendance"
        });
    }
});

router.post("/attendance", async (req, res) => {
    try {
        const {
            student_id,
            student_name,
            meal_date,
            meal_type,
            taken
        } = req.body;
        if (!student_id || !student_name || !meal_date || !meal_type) {
            return res.status(400).json({
                success: false,
                message: "Student, date and meal type are required"
            });
        }
        const validMeals = ["Breakfast", "Lunch", "Dinner"];
        if (!validMeals.includes(meal_type)) {
            return res.status(400).json({
                success: false,
                message: "Invalid meal type"
            });
        }
        const [student] = await db.query(
            "SELECT id, name FROM students WHERE id = ?",
            [student_id]
        );
        if (student.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Student not found"
            });
        }
        const [result] = await db.query(`
            INSERT INTO mess_attendance
            (student_id, student_name, meal_date, meal_type, taken)
            VALUES (?, ?, ?, ?, ?)
        `, [
            student_id,
            student[0].name,
            meal_date,
            meal_type,
            taken ? 1 : 0
        ]);
        res.status(201).json({
            success: true,
            message: "Mess attendance saved successfully",
            id: result.insertId
        });
    } catch (error) {
        if (error.code === "ER_DUP_ENTRY") {
            return res.status(400).json({
                success: false,
                message: "Attendance already exists for this student and meal"
            });
        }
        console.error("Add attendance error:", error);
        res.status(500).json({
            success: false,
            message: "Failed to save mess attendance"
        });
    }
});

router.put("/attendance/:id", async (req, res) => {
    try {
        const { taken } = req.body;
        const [result] = await db.query(`
            UPDATE mess_attendance
            SET taken = ?
            WHERE id = ?
        `, [
            taken ? 1 : 0,
            req.params.id
        ]);
        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Attendance record not found"
            });
        }
        res.json({
            success: true,
            message: "Mess attendance updated successfully"
        });
    } catch (error) {
        console.error("Update attendance error:", error);
        res.status(500).json({
            success: false,
            message: "Failed to update mess attendance"
        });
    }
});

router.delete("/attendance/:id", async (req, res) => {
    try {
        const [result] = await db.query(
            "DELETE FROM mess_attendance WHERE id = ?",
            [req.params.id]
        );
        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Attendance record not found"
            });
        }
        res.json({
            success: true,
            message: "Mess attendance deleted successfully"
        });
    } catch (error) {
        console.error("Delete attendance error:", error);
        res.status(500).json({
            success: false,
            message: "Failed to delete mess attendance"
        });
    }
});

module.exports = router;