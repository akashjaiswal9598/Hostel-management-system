// ===============================
// LOGIN PROTECTION
// ===============================
if (localStorage.getItem("isLoggedIn") !== "true") {
    window.location.href = "login.html";
}
// ===============================
// API
// ===============================
const DASHBOARD_API = "http://localhost:5000/api/dashboard";
// ===============================
// ELEMENTS
// ===============================
const totalStudents = document.getElementById("totalStudents");
const totalRooms = document.getElementById("totalRooms");
const occupiedBeds = document.getElementById("occupiedBeds");
const pendingFees = document.getElementById("pendingFees");
const recentStudents = document.getElementById("recentStudents");
const recentComplaints = document.getElementById("recentComplaints");
// ===============================
// LOAD SUMMARY
// ===============================
async function loadSummary() {
    try {
        const response = await fetch(`${DASHBOARD_API}/summary`);
        const result = await response.json();
        if (!result.success) {
            throw new Error(result.message);
        }
        totalStudents.textContent = result.data.totalStudents;
        totalRooms.textContent = result.data.totalRooms;
        occupiedBeds.textContent = result.data.occupiedBeds;
        pendingFees.textContent = "₹" + Number(result.data.pendingFees || 0).toLocaleString("en-IN");
    } catch (error) {
        console.error("Dashboard summary error:", error);
    }
}
// ===============================
// LOAD RECENT STUDENTS
// ===============================
async function loadRecentStudents() {
    try {
        const response = await fetch(`${DASHBOARD_API}/students`);
        const result = await response.json();
        if (!result.success) {
            throw new Error(result.message);
        }
        recentStudents.innerHTML = "";
        if (result.data.length === 0) {
            recentStudents.innerHTML = `
                <tr>
                    <td colspan="4">No student data available</td>
                </tr>
            `;
            return;
        }
        result.data.forEach(student => {
            const row = document.createElement("tr");
            row.innerHTML = `
                <td>${student.name}</td>
                <td>${student.room || "-"}</td>
                <td>${student.course || "-"}</td>
                <td>${student.status || "-"}</td>
            `;
            recentStudents.appendChild(row);
        });
    } catch (error) {
        console.error("Recent students error:", error);
        recentStudents.innerHTML = `
            <tr>
                <td colspan="4">Failed to load students</td>
            </tr>
        `;
    }
}
// ===============================
// LOAD RECENT COMPLAINTS
// ===============================
async function loadRecentComplaints() {
    try {
        const response = await fetch(`${DASHBOARD_API}/complaints`);
        const result = await response.json();
        if (!result.success) {
            throw new Error(result.message);
        }
        recentComplaints.innerHTML = "";
        if (result.data.length === 0) {
            recentComplaints.innerHTML = `
                <div class="empty-state">
                    <span>📝</span>
                    <p>No complaints available</p>
                </div>
            `;
            return;
        }
        result.data.forEach(complaint => {
            const item = document.createElement("div");
            item.className = "complaint-item";
            const date = complaint.complaint_at
                ? new Date(complaint.complaint_at).toLocaleDateString("en-IN")
                : "-";
            item.innerHTML = `
                <div class="complaint-info">
                    <strong>${complaint.title}</strong>
                    <span>${complaint.student_name}</span>
                    <small>${complaint.category} • ${date}</small>
                </div>
                <div class="complaint-status">
                    <span>${complaint.status}</span>
                </div>
            `;
            recentComplaints.appendChild(item);
        });
    } catch (error) {
        console.error("Recent complaints error:", error);
        recentComplaints.innerHTML = `
            <div class="empty-state">
                <span>⚠️</span>
                <p>Failed to load complaints</p>
            </div>
        `;
    }
}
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
document.getElementById("menuToggle").addEventListener("click", function() {
    document.getElementById("sidebar").classList.toggle("open");
});
// ===============================
// INITIAL LOAD
// ===============================
loadSummary();
loadRecentStudents();
loadRecentComplaints();