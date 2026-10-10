// ===============================
// LOGIN PROTECTION
// ===============================
if (localStorage.getItem("isLoggedIn") !== "true") {
    window.location.href = "login.html";
}
// ===============================
// API
// ===============================
const REPORT_API = "http://localhost:5000/api/reports";
// ===============================
// DATA
// ===============================
let students = [];
let rooms = [];
let complaints = [];
let attendance = [];
// ===============================
// ELEMENTS
// ===============================
const totalStudents = document.getElementById("totalStudents");
const totalRooms = document.getElementById("totalRooms");
const totalCollected = document.getElementById("totalCollected");
const totalComplaints = document.getElementById("totalComplaints");
const reportType = document.getElementById("reportType");
const reportSearch = document.getElementById("reportSearch");
const generateBtn = document.getElementById("generateBtn");
const printBtn = document.getElementById("printBtn");
const reportHead = document.getElementById("reportHead");
const reportBody = document.getElementById("reportBody");
const resultTitle = document.getElementById("resultTitle");
const resultCount = document.getElementById("resultCount");
// ===============================
// LOAD ALL REPORT DATA
// ===============================
async function loadReportData() {
    try {
        const [summaryRes, studentsRes, roomsRes, complaintsRes, attendanceRes] = await Promise.all([
            fetch(`${REPORT_API}/summary`),
            fetch(`${REPORT_API}/students`),
            fetch(`${REPORT_API}/rooms`),
            fetch(`${REPORT_API}/complaints`),
            fetch(`${REPORT_API}/attendance`)
        ]);
        const summary = await summaryRes.json();
        const studentData = await studentsRes.json();
        const roomData = await roomsRes.json();
        const complaintData = await complaintsRes.json();
        const attendanceData = await attendanceRes.json();
        if (!summary.success || !studentData.success || !roomData.success || !complaintData.success || !attendanceData.success) {
            throw new Error("Failed to load report data");
        }
        students = studentData.data.map(student => ({
            id: student.id,
            name: student.name,
            rollNumber: student.roll_number,
            phone: student.phone,
            email: student.email,
            course: student.course,
            year: student.year,
            room: student.room,
            bed: student.bed,
            totalFee: Number(student.total_fee || 0),
            paidFee: Number(student.paid_fee || 0),
            status: student.status
        }));
        rooms = roomData.data.map(room => ({
            id: room.id,
            roomNumber: room.room_number,
            floor: room.floor,
            roomType: room.room_type,
            beds: Number(room.beds || 0),
            occupiedBeds: Number(room.occupied_beds || 0)
        }));
        complaints = complaintData.data.map(complaint => ({
            id: complaint.id,
            studentId: complaint.student_id,
            studentName: complaint.student_name,
            title: complaint.title,
            category: complaint.category,
            priority: complaint.priority,
            description: complaint.description,
            status: complaint.status,
            date: complaint.complaint_at
        }));
        attendance = attendanceData.data.map(record => ({
            id: record.id,
            studentId: record.student_id,
            studentName: record.student_name,
            date: record.attendance_date,
            status: record.status
        }));
        totalStudents.textContent = summary.data.totalStudents;
        totalRooms.textContent = summary.data.totalRooms;
        totalCollected.textContent = "₹" + Number(summary.data.feesCollected || 0).toLocaleString("en-IN");
        totalComplaints.textContent = summary.data.totalComplaints;
        generateReport();
    } catch (error) {
        console.error("Report loading error:", error);
        alert("Failed to load reports from database.");
    }
}
// ===============================
// STUDENT REPORT
// ===============================
function studentReport(search = "") {
    resultTitle.textContent = "Student Report";
    const data = students.filter(student => {
        const text = `${student.name} ${student.rollNumber} ${student.phone} ${student.course} ${student.room}`.toLowerCase();
        return text.includes(search.toLowerCase());
    });
    reportHead.innerHTML = `
        <tr>
            <th>Name</th>
            <th>Roll Number</th>
            <th>Phone</th>
            <th>Course</th>
            <th>Year</th>
            <th>Room</th>
            <th>Fee Status</th>
        </tr>
    `;
    reportBody.innerHTML = "";
    data.forEach(student => {
        const totalFee = Number(student.totalFee || 0);
        const paidFee = Number(student.paidFee || 0);
        const pending = Math.max(totalFee - paidFee, 0);
        const row = document.createElement("tr");
        row.innerHTML = `
            <td>${student.name}</td>
            <td>${student.rollNumber}</td>
            <td>${student.phone || "-"}</td>
            <td>${student.course || "-"}</td>
            <td>${student.year || "-"}</td>
            <td>${student.room || "-"}</td>
            <td>₹${pending.toLocaleString("en-IN")} Pending</td>
        `;
        reportBody.appendChild(row);
    });
    resultCount.textContent = `${data.length} records`;
}
// ===============================
// ROOM REPORT
// ===============================
function roomReport(search = "") {
    resultTitle.textContent = "Room Occupancy Report";
    const data = rooms.filter(room => String(room.roomNumber).toLowerCase().includes(search.toLowerCase()));
    reportHead.innerHTML = `
        <tr>
            <th>Room</th>
            <th>Floor</th>
            <th>Room Type</th>
            <th>Total Beds</th>
            <th>Occupied Beds</th>
            <th>Available Beds</th>
            <th>Occupancy</th>
        </tr>
    `;
    reportBody.innerHTML = "";
    data.forEach(room => {
        const beds = Number(room.beds || 0);
        const occupied = Number(room.occupiedBeds || 0);
        const available = Math.max(beds - occupied, 0);
        const occupancy = beds > 0 ? ((occupied / beds) * 100).toFixed(1) : 0;
        const row = document.createElement("tr");
        row.innerHTML = `
            <td>${room.roomNumber}</td>
            <td>${room.floor || "-"}</td>
            <td>${room.roomType || "-"}</td>
            <td>${beds}</td>
            <td>${occupied}</td>
            <td>${available}</td>
            <td>${occupancy}%</td>
        `;
        reportBody.appendChild(row);
    });
    resultCount.textContent = `${data.length} rooms`;
}
// ===============================
// FEE REPORT
// ===============================
function feeReport(search = "") {
    resultTitle.textContent = "Fee Report";
    const data = students.filter(student => {
        const text = `${student.name} ${student.rollNumber}`.toLowerCase();
        return text.includes(search.toLowerCase());
    });
    reportHead.innerHTML = `
        <tr>
            <th>Student</th>
            <th>Roll Number</th>
            <th>Total Fee</th>
            <th>Paid</th>
            <th>Pending</th>
            <th>Status</th>
        </tr>
    `;
    reportBody.innerHTML = "";
    data.forEach(student => {
        const total = Number(student.totalFee || 0);
        const paid = Number(student.paidFee || 0);
        const pending = Math.max(total - paid, 0);
        const status = pending === 0 ? "Paid" : "Pending";
        const row = document.createElement("tr");
        row.innerHTML = `
            <td>${student.name}</td>
            <td>${student.rollNumber}</td>
            <td>₹${total.toLocaleString("en-IN")}</td>
            <td>₹${paid.toLocaleString("en-IN")}</td>
            <td>₹${pending.toLocaleString("en-IN")}</td>
            <td>${status}</td>
        `;
        reportBody.appendChild(row);
    });
    resultCount.textContent = `${data.length} records`;
}
// ===============================
// COMPLAINT REPORT
// ===============================
function complaintReport(search = "") {
    resultTitle.textContent = "Complaint Report";
    const data = complaints.filter(complaint => {
        const text = `${complaint.studentName} ${complaint.title} ${complaint.category} ${complaint.status}`.toLowerCase();
        return text.includes(search.toLowerCase());
    });
    reportHead.innerHTML = `
        <tr>
            <th>Student</th>
            <th>Title</th>
            <th>Category</th>
            <th>Priority</th>
            <th>Status</th>
            <th>Date</th>
        </tr>
    `;
    reportBody.innerHTML = "";
    data.forEach(complaint => {
        const row = document.createElement("tr");
        row.innerHTML = `
            <td>${complaint.studentName}</td>
            <td>${complaint.title}</td>
            <td>${complaint.category}</td>
            <td>${complaint.priority}</td>
            <td>${complaint.status}</td>
            <td>${complaint.date ? new Date(complaint.date).toLocaleDateString("en-IN") : "-"}</td>
        `;
        reportBody.appendChild(row);
    });
    resultCount.textContent = `${data.length} complaints`;
}
// ===============================
// ATTENDANCE REPORT
// ===============================
function attendanceReport(search = "") {
    resultTitle.textContent = "Attendance Report";
    const result = {};
    attendance.forEach(record => {
        if (!result[record.studentId]) {
            result[record.studentId] = {
                studentName: record.studentName,
                total: 0,
                present: 0,
                absent: 0
            };
        }
        result[record.studentId].total++;
        if (record.status === "Present") result[record.studentId].present++;
        if (record.status === "Absent") result[record.studentId].absent++;
    });
    let data = Object.values(result);
    data = data.filter(student => student.studentName.toLowerCase().includes(search.toLowerCase()));
    reportHead.innerHTML = `
        <tr>
            <th>Student</th>
            <th>Total Days</th>
            <th>Present</th>
            <th>Absent</th>
            <th>Attendance %</th>
        </tr>
    `;
    reportBody.innerHTML = "";
    data.forEach(student => {
        const percentage = student.total > 0 ? ((student.present / student.total) * 100).toFixed(1) : 0;
        const row = document.createElement("tr");
        row.innerHTML = `
            <td>${student.studentName}</td>
            <td>${student.total}</td>
            <td>${student.present}</td>
            <td>${student.absent}</td>
            <td>${percentage}%</td>
        `;
        reportBody.appendChild(row);
    });
    resultCount.textContent = `${data.length} students`;
}
// ===============================
// GENERATE REPORT
// ===============================
function generateReport() {
    const type = reportType.value;
    const search = reportSearch.value.trim();
    if (type === "students") {
        studentReport(search);
    } else if (type === "rooms") {
        roomReport(search);
    } else if (type === "fees") {
        feeReport(search);
    } else if (type === "complaints") {
        complaintReport(search);
    } else if (type === "attendance") {
        attendanceReport(search);
    }
}
// ===============================
// EVENTS
// ===============================
generateBtn.addEventListener("click", generateReport);
reportSearch.addEventListener("input", generateReport);
reportType.addEventListener("change", generateReport);
// ===============================
// PRINT REPORT
// ===============================
printBtn.addEventListener("click", function() {
    if (reportBody.children.length === 0) {
        alert("Please generate a report first.");
        return;
    }
    const reportContent = document.querySelector(".report-result").innerHTML;
    const printWindow = window.open("", "", "width=1000,height=700");
    printWindow.document.write(`
        <html>
        <head>
            <title>${resultTitle.textContent}</title>
            <style>
                body { font-family: Arial, sans-serif; padding: 30px; }
                h2 { margin-bottom: 5px; }
                p { color: #666; }
                table { width: 100%; border-collapse: collapse; margin-top: 20px; }
                th, td { border: 1px solid #ddd; padding: 10px; text-align: left; }
                th { background: #f2f2f2; }
            </style>
        </head>
        <body>
            <h1>Smart Hostel Management System</h1>
            ${reportContent}
        </body>
        </html>
    `);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
        printWindow.print();
        printWindow.close();
    }, 500);
});
// ===============================
// LOGOUT
// ===============================
document.getElementById("logoutBtn").addEventListener("click", function() {
    localStorage.removeItem("isLoggedIn");
    localStorage.removeItem("userRole");
    localStorage.removeItem("userEmail");
    window.location.href = "login.html";
});
// ===============================
// MOBILE SIDEBAR
// ===============================
document.getElementById("menuBtn").addEventListener("click", function() {
    document.getElementById("sidebar").classList.toggle("open");
});
// ===============================
// INITIAL LOAD
// ===============================
loadReportData();