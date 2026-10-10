const express = require("express");
const db = require("../config/db");

const router = express.Router();

router.post("/login", async (req, res) => {
    const { email, password } = req.body;

    try {
        const [users] = await db.query(
            "SELECT * FROM users WHERE email = ? AND password = ?",
            [email, password]
        );

        if (users.length === 0) {
            return res.json({
                success: false,
                message: "Wrong email or password"
            });
        }

        res.json({
            success: true,
            message: "Login successful",
            user: users[0]
        });

    } catch (error) {
        console.log(error);

        res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
});

module.exports = router;