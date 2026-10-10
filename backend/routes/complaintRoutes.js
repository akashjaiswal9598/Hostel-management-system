const express=require("express");
const router=express.Router();
const db=require("../config/db");

router.get("/",async(req,res)=>{
    try{
        const [rows]=await db.query(`
            SELECT
                id,
                student_id,
                student_name,
                title,
                category,
                priority,
                description,
                status,
                complaint_at
            FROM complaints
            ORDER BY id DESC
        `);

        res.json({
            success:true,
            complaints:rows
        });

    }catch(error){
        console.error("Get complaints error:",error);

        res.status(500).json({
            success:false,
            message:"Failed to fetch complaints",
            error:error.message
        });
    }
});

router.get("/:id",async(req,res)=>{
    try{
        const {id}=req.params;

        const [rows]=await db.query(`
            SELECT
                id,
                student_id,
                student_name,
                title,
                category,
                priority,
                description,
                status,
                complaint_at
            FROM complaints
            WHERE id=?
        `,[id]);

        if(rows.length===0){
            return res.status(404).json({
                success:false,
                message:"Complaint not found"
            });
        }

        res.json({
            success:true,
            complaint:rows[0]
        });

    }catch(error){
        console.error("Get single complaint error:",error);

        res.status(500).json({
            success:false,
            message:"Failed to fetch complaint",
            error:error.message
        });
    }
});

router.post("/",async(req,res)=>{
    try{
        const {
            student_id,
            title,
            category,
            priority,
            description
        }=req.body;

        if(!student_id||!title||!category||!description){
            return res.status(400).json({
                success:false,
                message:"Please provide student, title, category and description"
            });
        }

        const [students]=await db.query(`
            SELECT id,name
            FROM students
            WHERE id=?
        `,[student_id]);

        if(students.length===0){
            return res.status(404).json({
                success:false,
                message:"Student not found"
            });
        }

        const studentName=students[0].name;

        const [result]=await db.query(`
            INSERT INTO complaints
            (
                student_id,
                student_name,
                title,
                category,
                priority,
                description,
                status
            )
            VALUES(?,?,?,?,?,?,?)
        `,[
            student_id,
            studentName,
            title,
            category,
            priority||"Medium",
            description,
            "Pending"
        ]);

        res.status(201).json({
            success:true,
            message:"Complaint submitted successfully",
            complaintId:result.insertId
        });

    }catch(error){
        console.error("Add complaint error:",error);

        res.status(500).json({
            success:false,
            message:"Failed to submit complaint",
            error:error.message
        });
    }
});

router.put("/:id",async(req,res)=>{
    try{
        const {id}=req.params;
        const {
            title,
            category,
            priority,
            description,
            status
        }=req.body;

        const [existing]=await db.query(`
            SELECT id
            FROM complaints
            WHERE id=?
        `,[id]);

        if(existing.length===0){
            return res.status(404).json({
                success:false,
                message:"Complaint not found"
            });
        }

        await db.query(`
            UPDATE complaints
            SET
                title=?,
                category=?,
                priority=?,
                description=?,
                status=?
            WHERE id=?
        `,[
            title,
            category,
            priority||"Medium",
            description,
            status||"Pending",
            id
        ]);

        res.json({
            success:true,
            message:"Complaint updated successfully"
        });

    }catch(error){
        console.error("Update complaint error:",error);

        res.status(500).json({
            success:false,
            message:"Failed to update complaint"
        });
    }
});

router.delete("/:id",async(req,res)=>{
    try{
        const {id}=req.params;

        const [result]=await db.query(`
            DELETE FROM complaints
            WHERE id=?
        `,[id]);

        if(result.affectedRows===0){
            return res.status(404).json({
                success:false,
                message:"Complaint not found"
            });
        }

        res.json({
            success:true,
            message:"Complaint deleted successfully"
        });

    }catch(error){
        console.error("Delete complaint error:",error);

        res.status(500).json({
            success:false,
            message:"Failed to delete complaint"
        });
    }
});

module.exports=router;