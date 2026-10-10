const express = require("express");
const router = express.Router();

const db = require("../config/db");


// ==========================================
// GET ALL PAYMENTS
// ==========================================

router.get("/", async (req, res) => {

    try {

        const [rows] = await db.query(`
            SELECT
                p.id,
                p.student_id,
                p.student_name,
                p.amount,
                p.payment_date,
                p.method,
                p.reference
            FROM payments p
            ORDER BY p.id DESC
        `);

        res.json({
            success: true,
            data: rows
        });

    } catch (error) {

        console.error("Get payments error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch payments"
        });

    }

});


// ==========================================
// GET PAYMENT BY ID
// ==========================================

router.get("/:id", async (req, res) => {

    try {

        const [rows] = await db.query(
            "SELECT * FROM payments WHERE id = ?",
            [req.params.id]
        );

        if (rows.length === 0) {

            return res.status(404).json({
                success: false,
                message: "Payment not found"
            });

        }

        res.json({
            success: true,
            data: rows[0]
        });

    } catch (error) {

        console.error("Get payment error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch payment"
        });

    }

});


// ==========================================
// ADD PAYMENT
// ==========================================

router.post("/", async (req, res) => {

    const connection = await db.getConnection();

    try {

        const {
            student_id,
            amount,
            payment_date,
            method,
            reference
        } = req.body;


        if (!student_id || !amount) {

            return res.status(400).json({
                success: false,
                message: "Student and amount are required"
            });

        }


        if (Number(amount) <= 0) {

            return res.status(400).json({
                success: false,
                message: "Payment amount must be greater than 0"
            });

        }


        await connection.beginTransaction();


        // Find student

        const [students] = await connection.query(
            `
            SELECT
                id,
                name,
                total_fee,
                paid_fee
            FROM students
            WHERE id = ?
            FOR UPDATE
            `,
            [student_id]
        );


        if (students.length === 0) {

            await connection.rollback();

            return res.status(404).json({
                success: false,
                message: "Student not found"
            });

        }


        const student = students[0];

        const totalFee =
            Number(student.total_fee) || 0;

        const paidFee =
            Number(student.paid_fee) || 0;

        const paymentAmount =
            Number(amount);


        // Prevent overpayment

        if (
            totalFee > 0 &&
            paidFee + paymentAmount > totalFee
        ) {

            await connection.rollback();

            return res.status(400).json({
                success: false,
                message:
                    `Payment cannot exceed pending fee. Pending amount: ₹${Math.max(totalFee - paidFee, 0)}`
            });

        }


        // Insert payment

        await connection.query(
            `
            INSERT INTO payments
            (
                student_id,
                student_name,
                amount,
                payment_date,
                method,
                reference
            )
            VALUES (?, ?, ?, ?, ?, ?)
            `,
            [
                student.id,
                student.name,
                paymentAmount,
                payment_date ||
                    new Date()
                        .toISOString()
                        .split("T")[0],
                method || "Cash",
                reference || ""
            ]
        );


        // Update student's paid fee

        await connection.query(
            `
            UPDATE students
            SET paid_fee = paid_fee + ?
            WHERE id = ?
            `,
            [
                paymentAmount,
                student.id
            ]
        );


        await connection.commit();


        res.status(201).json({
            success: true,
            message: "Payment added successfully"
        });


    } catch (error) {

        await connection.rollback();

        console.error(
            "Add payment error:",
            error
        );

        res.status(500).json({
            success: false,
            message: "Failed to add payment"
        });

    } finally {

        connection.release();

    }

});


// ==========================================
// DELETE PAYMENT
// ==========================================

router.delete("/:id", async (req, res) => {

    const connection = await db.getConnection();

    try {

        await connection.beginTransaction();


        // Find payment

        const [payments] = await connection.query(
            `
            SELECT
                id,
                student_id,
                amount
            FROM payments
            WHERE id = ?
            FOR UPDATE
            `,
            [req.params.id]
        );


        if (payments.length === 0) {

            await connection.rollback();

            return res.status(404).json({
                success: false,
                message: "Payment not found"
            });

        }


        const payment = payments[0];


        // Delete payment

        await connection.query(
            "DELETE FROM payments WHERE id = ?",
            [req.params.id]
        );


        // Reduce student's paid fee

        await connection.query(
            `
            UPDATE students
            SET paid_fee =
                GREATEST(paid_fee - ?, 0)
            WHERE id = ?
            `,
            [
                payment.amount,
                payment.student_id
            ]
        );


        await connection.commit();


        res.json({
            success: true,
            message: "Payment deleted successfully"
        });


    } catch (error) {

        await connection.rollback();

        console.error(
            "Delete payment error:",
            error
        );

        res.status(500).json({
            success: false,
            message: "Failed to delete payment"
        });

    } finally {

        connection.release();

    }

});


module.exports = router;