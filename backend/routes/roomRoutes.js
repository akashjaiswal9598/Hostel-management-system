const express = require("express");
const router = express.Router();

const db = require("../config/db");

// ===============================
// GET ALL ROOMS
// ===============================
router.get("/", async (req, res) => {
    try {
        const [rows] = await db.query(
            "SELECT * FROM rooms ORDER BY room_number ASC"
        );

        res.json({
            success: true,
            data: rows
        });

    } catch (error) {
        console.error("Get rooms error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch rooms"
        });
    }
});


// ===============================
// GET SINGLE ROOM
// ===============================
router.get("/:id", async (req, res) => {
    try {
        const [rows] = await db.query(
            "SELECT * FROM rooms WHERE id = ?",
            [req.params.id]
        );

        if (rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Room not found"
            });
        }

        res.json({
            success: true,
            data: rows[0]
        });

    } catch (error) {
        console.error("Get room error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch room"
        });
    }
});


// ===============================
// ADD ROOM
// ===============================
router.post("/", async (req, res) => {
    try {

        const {
            room_number,
            floor,
            room_type,
            beds,
            occupied_beds = 0
        } = req.body;

        if (!room_number || !beds) {
            return res.status(400).json({
                success: false,
                message: "Room number and beds are required"
            });
        }

        if (Number(occupied_beds) > Number(beds)) {
            return res.status(400).json({
                success: false,
                message: "Occupied beds cannot be greater than total beds"
            });
        }

        const [result] = await db.query(
            `INSERT INTO rooms
            (room_number, floor, room_type, beds, occupied_beds)
            VALUES (?, ?, ?, ?, ?)`,
            [
                room_number,
                floor,
                room_type,
                Number(beds),
                Number(occupied_beds)
            ]
        );

        res.status(201).json({
            success: true,
            message: "Room added successfully",
            id: result.insertId
        });

    } catch (error) {
        console.error("Add room error:", error);

        if (error.code === "ER_DUP_ENTRY") {
            return res.status(400).json({
                success: false,
                message: "Room number already exists"
            });
        }

        res.status(500).json({
            success: false,
            message: "Failed to add room"
        });
    }
});


// ===============================
// UPDATE ROOM
// ===============================
router.put("/:id", async (req, res) => {
    try {

        const {
            room_number,
            floor,
            room_type,
            beds,
            occupied_beds = 0
        } = req.body;

        if (!room_number || !beds) {
            return res.status(400).json({
                success: false,
                message: "Room number and beds are required"
            });
        }

        if (Number(occupied_beds) > Number(beds)) {
            return res.status(400).json({
                success: false,
                message: "Occupied beds cannot be greater than total beds"
            });
        }

        const [result] = await db.query(
            `UPDATE rooms
             SET room_number = ?,
                 floor = ?,
                 room_type = ?,
                 beds = ?,
                 occupied_beds = ?
             WHERE id = ?`,
            [
                room_number,
                floor,
                room_type,
                Number(beds),
                Number(occupied_beds),
                req.params.id
            ]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Room not found"
            });
        }

        res.json({
            success: true,
            message: "Room updated successfully"
        });

    } catch (error) {
        console.error("Update room error:", error);

        if (error.code === "ER_DUP_ENTRY") {
            return res.status(400).json({
                success: false,
                message: "Room number already exists"
            });
        }

        res.status(500).json({
            success: false,
            message: "Failed to update room"
        });
    }
});


// ===============================
// DELETE ROOM
// ===============================
router.delete("/:id", async (req, res) => {
    try {

        const [result] = await db.query(
            "DELETE FROM rooms WHERE id = ?",
            [req.params.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Room not found"
            });
        }

        res.json({
            success: true,
            message: "Room deleted successfully"
        });

    } catch (error) {
        console.error("Delete room error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to delete room"
        });
    }
});


module.exports = router;