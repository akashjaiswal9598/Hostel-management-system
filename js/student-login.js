const API="http://localhost:5000/api";
const loginForm=document.getElementById("loginForm");
const loginMessage=document.getElementById("loginMessage");
const rememberMe=document.getElementById("rememberMe");

loginForm.addEventListener("submit",async function(e){
    e.preventDefault();

    const rollNumber=document.getElementById("rollNumber").value.trim();
    const phone=document.getElementById("phone").value.trim();

    if(!rollNumber||!phone){
        loginMessage.textContent="Please enter Roll Number and Phone Number.";
        return;
    }

    loginMessage.textContent="Checking student...";

    try{
        const response=await fetch(`${API}/students`);

        if(!response.ok){
            loginMessage.textContent="Server error: "+response.status;
            return;
        }

        const data=await response.json();

        console.log("Students API Response:",data);

        let students=[];

        if(Array.isArray(data)){
            students=data;
        }else if(Array.isArray(data.students)){
            students=data.students;
        }else if(Array.isArray(data.data)){
            students=data.data;
        }else if(data.data&&Array.isArray(data.data.students)){
            students=data.data.students;
        }

        if(students.length===0){
            loginMessage.textContent="No student data available.";
            console.log("Student list not found:",data);
            return;
        }

        const enteredRoll=String(rollNumber).trim();
        const enteredPhone=String(phone).replace(/\D/g,"");

        const student=students.find(s=>{
            const studentRoll=String(s.roll_number||"").trim();
            const studentPhone=String(s.phone||"").replace(/\D/g,"");

            return studentRoll===enteredRoll&&studentPhone===enteredPhone;
        });

        if(!student){
            loginMessage.textContent="Invalid Roll Number or Phone Number.";
            return;
        }

        localStorage.setItem("studentLoggedIn","true");
        localStorage.setItem("studentId",student.id);
        localStorage.setItem("studentName",student.name);

        if(rememberMe&&rememberMe.checked){
            localStorage.setItem("studentRemember","true");
        }

        loginMessage.textContent="Login successful!";

        setTimeout(()=>{
            window.location.href="student-dashboard.html";
        },500);

    }catch(error){
        console.error("Student Login Error:",error);
        loginMessage.textContent="Connection failed. Please check backend.";
    }
});