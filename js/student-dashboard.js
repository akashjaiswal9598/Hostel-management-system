const API="http://localhost:5000/api";
const studentId=localStorage.getItem("studentId");

if(!studentId){
    window.location.href="student-login.html";
}

async function loadStudent(){
    try{
        const response=await fetch(`${API}/students/${studentId}`);

        if(!response.ok){
            throw new Error("Student API error");
        }

        const data=await response.json();
        const student=data.student||data.data||data;

        if(!student||!student.id){
            throw new Error("Student details not found");
        }

        document.getElementById("studentName").textContent=student.name||"Student";
        document.getElementById("profileName").textContent=student.name||"-";
        document.getElementById("rollNumber").textContent=student.roll_number||"-";
        document.getElementById("course").textContent=student.course||"-";
        document.getElementById("year").textContent=student.year||"-";
        document.getElementById("phone").textContent=student.phone||"-";
        document.getElementById("email").textContent=student.email||"-";
        document.getElementById("room").textContent=student.room||"-";
        document.getElementById("bed").textContent=student.bed||"-";

        const totalFee=Number(student.total_fee||0);
        const paidFee=Number(student.paid_fee||0);
        const pendingFee=Math.max(totalFee-paidFee,0);

        document.getElementById("totalFee").textContent="₹"+totalFee;
        document.getElementById("feeStatus").textContent="Paid ₹"+paidFee;
        document.getElementById("pendingFee").textContent="₹"+pendingFee;

        localStorage.setItem("studentName",student.name||"Student");

        await loadAttendance();
        await loadMess();
        await loadNotices();
        await loadMyComplaints();

    }catch(error){
        console.error("Dashboard student error:",error);
        alert("Unable to load student data. Check that backend is running.");
    }
}

async function loadAttendance(){
    try{
        const response=await fetch(`${API}/attendance`);

        if(!response.ok){
            throw new Error("Attendance API error");
        }

        const data=await response.json();
        const records=data.attendance||data.data||data;

        if(!Array.isArray(records)){
            throw new Error("Invalid attendance data");
        }

        const studentRecords=records.filter(a=>
            String(a.student_id)===String(studentId)
        );

        const total=studentRecords.length;
        const present=studentRecords.filter(a=>
            String(a.status).toLowerCase()==="present"
        ).length;

        const percentage=total>0?Math.round((present/total)*100):0;

        document.getElementById("attendance").textContent=percentage+"%";
        document.getElementById("attendanceText").textContent=
            present+" Present / "+total+" Total";

        const today=new Date();
        const todayString=
            today.getFullYear()+"-"+
            String(today.getMonth()+1).padStart(2,"0")+"-"+
            String(today.getDate()).padStart(2,"0");

        const todayRecord=studentRecords.find(a=>
            String(a.attendance_date).substring(0,10)===todayString
        );

        document.getElementById("todayAttendance").innerHTML=
            todayRecord
            ? `<strong>${todayRecord.status}</strong>`
            : "Attendance not marked today.";

    }catch(error){
        console.error("Attendance error:",error);
        document.getElementById("todayAttendance").textContent="Unable to load attendance.";
    }
}

async function loadMess(){
    try{
        const today=new Date();
        const todayString=
            today.getFullYear()+"-"+
            String(today.getMonth()+1).padStart(2,"0")+"-"+
            String(today.getDate()).padStart(2,"0");

        const response=await fetch(`${API}/mess/menu/date/${todayString}`);

        if(!response.ok){
            document.getElementById("todayMenu").textContent="No menu available today.";
            return;
        }

        const data=await response.json();
        const menu=data.menu||data.menus||data.data||data;

        if(!Array.isArray(menu)||menu.length===0){
            document.getElementById("todayMenu").textContent="No menu available today.";
            return;
        }

        document.getElementById("todayMenu").innerHTML=menu.map(item=>`
            <div class="mess-item">
                <strong>${item.meal_type||"Meal"}</strong>
                <p>${item.items||"-"}</p>
            </div>
        `).join("");

    }catch(error){
        console.error("Mess error:",error);
        document.getElementById("todayMenu").textContent="Unable to load mess menu.";
    }
}

async function loadNotices(){
    try{
        const response=await fetch(`${API}/notices`);

        if(!response.ok){
            throw new Error("Notice API error");
        }

        const data=await response.json();
        const notices=data.notices||data.data||data;

        if(!Array.isArray(notices)||notices.length===0){
            document.getElementById("notices").textContent="No notices available.";
            return;
        }

        document.getElementById("notices").innerHTML=notices.slice(0,5).map(notice=>`
            <div class="notice-item">
                <strong>${notice.title||"Notice"}</strong>
                <p>${notice.description||""}</p>
            </div>
        `).join("");

    }catch(error){
        console.error("Notice error:",error);
        document.getElementById("notices").textContent="Unable to load notices.";
    }
}

async function loadMyComplaints(){
    try{
        const response=await fetch(`${API}/complaints`);

        if(!response.ok){
            throw new Error("Complaint API error");
        }

        const data=await response.json();
        const complaints=data.complaints||data.data||data;

        if(!Array.isArray(complaints)){
            throw new Error("Invalid complaint data");
        }

        const myComplaints=complaints.filter(c=>
            String(c.student_id)===String(studentId)
        );

        if(myComplaints.length===0){
            document.getElementById("myComplaints").textContent=
                "You have not submitted any complaint.";
            return;
        }

        document.getElementById("myComplaints").innerHTML=myComplaints.map(c=>`
            <div class="complaint-item">
                <strong>${c.title||"Complaint"}</strong>
                <span>${c.status||"Pending"}</span>
                <p><b>Category:</b> ${c.category||"-"}</p>
                <p><b>Priority:</b> ${c.priority||"-"}</p>
                <p>${c.description||""}</p>
            </div>
        `).join("");

    }catch(error){
        console.error("My complaints error:",error);
        document.getElementById("myComplaints").textContent=
            "Unable to load complaints.";
    }
}

document.getElementById("complaintForm").addEventListener("submit",async function(e){
    e.preventDefault();

    const title=document.getElementById("complaintTitle").value.trim();
    const category=document.getElementById("complaintCategory").value;
    const priority=document.getElementById("complaintPriority").value;
    const description=document.getElementById("complaintDescription").value.trim();
    const message=document.getElementById("complaintMessage");

    if(!title||!category||!description){
        message.textContent="Please fill all required fields.";
        return;
    }

    message.textContent="Submitting complaint...";

    try{
        const response=await fetch(`${API}/complaints`,{
            method:"POST",
            headers:{
                "Content-Type":"application/json"
            },
            body:JSON.stringify({
                student_id:Number(studentId),
                title:title,
                category:category,
                priority:priority,
                description:description
            })
        });

        const data=await response.json();

        if(!response.ok){
            throw new Error(data.message||"Complaint submission failed");
        }

        message.textContent="Complaint submitted successfully!";

        document.getElementById("complaintForm").reset();

        await loadMyComplaints();

    }catch(error){
        console.error("Complaint submit error:",error);
        message.textContent=error.message||"Unable to submit complaint.";
    }
});

document.getElementById("logoutBtn").addEventListener("click",()=>{
    localStorage.removeItem("studentLoggedIn");
    localStorage.removeItem("studentId");
    localStorage.removeItem("studentName");
    localStorage.removeItem("studentRemember");
    window.location.href="student-login.html";
});

loadStudent();