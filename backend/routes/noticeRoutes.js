const express = require("express");
const router = express.Router();
const db = require("../config/db");

// ===============================
// GET ALL NOTICES
// ===============================
router.get("/", async (req, res) => {
    try {
        const [rows] = await db.query(
            "SELECT * FROM notices ORDER BY notice_date DESC, id DESC"
        );

        res.json({
            success: true,
            data: rows
        });

    } catch (error) {
        console.error("Get notices error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch notices"
        });
    }
});


// ===============================
// GET SINGLE NOTICE
// ===============================
router.get("/:id", async (req, res) => {
    try {
        const [rows] = await db.query(
            "SELECT * FROM notices WHERE id = ?",
            [req.params.id]
        );

        if (rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Notice not found"
            });
        }

        res.json({
            success: true,
            data: rows[0]
        });

    } catch (error) {
        console.error("Get notice error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch notice"
        });
    }
});


// ===============================
// CREATE NOTICE
// ===============================
router.post("/", async (req, res) => {
    try {
        const {
            title,
            category,
            notice_date,
            expiry_date,
            priority,
            description
        } = req.body;

        if (!title || !category || !notice_date || !description) {
            return res.status(400).json({
                success: false,
                message: "Required fields are missing"
            });
        }

        const [result] = await db.query(
            `INSERT INTO notices
            (title, category, notice_date, expiry_date, priority, description)
            VALUES (?, ?, ?, ?, ?, ?)`,
            [
                title,
                category,
                notice_date,
                expiry_date || null,
                priority || "Normal",
                description
            ]
        );

        res.status(201).json({
            success: true,
            message: "Notice created successfully",
            id: result.insertId
        });

    } catch (error) {
        console.error("Create notice error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to create notice"
        });
    }
});


// ===============================
// UPDATE NOTICE
// ===============================
router.put("/:id", async (req, res) => {
    try {
        const {
            title,
            category,
            notice_date,
            expiry_date,
            priority,
            description
        } = req.body;

        if (!title || !category || !notice_date || !description) {
            return res.status(400).json({
                success: false,
                message: "Required fields are missing"
            });
        }

        const [result] = await db.query(
            `UPDATE notices
             SET title = ?,
                 category = ?,
                 notice_date = ?,
                 expiry_date = ?,
                 priority = ?,
                 description = ?
             WHERE id = ?`,
            [
                title,
                category,
                notice_date,
                expiry_date || null,
                priority || "Normal",
                description,
                req.params.id
            ]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Notice not found"
            });
        }

        res.json({
            success: true,
            message: "Notice updated successfully"
        });

    } catch (error) {
        console.error("Update notice error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to update notice"
        });
    }
});


// ===============================
// DELETE NOTICE
// ===============================
router.delete("/:id", async (req, res) => {
    try {
        const [result] = await db.query(
            "DELETE FROM notices WHERE id = ?",
            [req.params.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Notice not found"
            });
        }

        res.json({
            success: true,
            message: "Notice deleted successfully"
        });

    } catch (error) {
        console.error("Delete notice error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to delete notice"
        });
    }
});


module.exports = router;