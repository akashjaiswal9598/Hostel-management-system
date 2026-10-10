// =========================================
// SMART HOSTEL - COMPLAINT MANAGEMENT
// MYSQL VERSION
// =========================================
const STUDENT_API = "http://localhost:5000/api/students";
const COMPLAINT_API = "http://localhost:5000/api/complaints";

let students = [];
let complaints = [];
let editingId = null;

// DOM
const complaintModal = document.getElementById("complaintModal");
const complaintForm = document.getElementById("complaintForm");
const addComplaintBtn = document.getElementById("addComplaintBtn");
const closeModal = document.getElementById("closeModal");
const cancelBtn = document.getElementById("cancelBtn");
const studentId = document.getElementById("studentId");
const complaintTitle = document.getElementById("complaintTitle");
const category = document.getElementById("category");
const priority = document.getElementById("priority");
const description = document.getElementById("description");
const status = document.getElementById("status");
const complaintDate = document.getElementById("complaintDate");
const complaintId = document.getElementById("complaintId");
const modalTitle = document.getElementById("modalTitle");
const complaintsTableBody = document.getElementById("complaintsTableBody");
const searchComplaint = document.getElementById("searchComplaint");
const statusFilter = document.getElementById("statusFilter");
const priorityFilter = document.getElementById("priorityFilter");

// PAGE LOAD
document.addEventListener("DOMContentLoaded", async () => {
    if (localStorage.getItem("isLoggedIn") !== "true") {
        window.location.href = "login.html";
        return;
    }
    setToday();
    await loadStudents();
    await loadComplaints();
});

// TODAY DATE
function setToday() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");
    complaintDate.value = `${year}-${month}-${day}`;
}

// LOAD STUDENTS
async function loadStudents() {
    try {
        const response = await fetch(STUDENT_API);
        if (!response.ok) throw new Error("Students API error");
        const result = await response.json();
        console.log("Students API Response:", result);
        if (!result.success) {
            throw new Error(result.message || "Failed to load students");
        }

        // Students API returns { success: true, data: [...] }
        students = Array.isArray(result.data) ? result.data : [];
        console.log("Students loaded:", students);
        populateStudents();
    } catch (error) {
        console.error("Student loading error:", error);
        students = [];
        studentId.innerHTML = `<option value="">Unable to load students</option>`;
    }
}

// STUDENT DROPDOWN
function populateStudents() {
    studentId.innerHTML = `<option value="">Select Student</option>`;

    if (students.length === 0) {
        studentId.innerHTML += `<option value="">No students available</option>`;
        return;
    }

    students.forEach(student => {
        const option = document.createElement("option");
        option.value = student.id;
        option.textContent = `${student.name} - ${student.roll_number || "No Roll Number"}`;
        studentId.appendChild(option);
    });
}

// LOAD COMPLAINTS
async function loadComplaints() {
    try {
        const response = await fetch(COMPLAINT_API);
        if (!response.ok) throw new Error("Complaints API error");

        const result = await response.json();
        console.log("Complaints API Response:", result);

        if (!result.success) {
            throw new Error(result.message || "Failed to load complaints");
        }

        if (Array.isArray(result.complaints)) {
            complaints = result.complaints;
        } else if (Array.isArray(result.data)) {
            complaints = result.data;
        } else {
            complaints = [];
        }

        renderComplaints();
        updateStats();
    } catch (error) {
        console.error("Complaint loading error:", error);
        complaints = [];
        renderComplaints();
        updateStats();
    }
}

// RENDER COMPLAINTS
function renderComplaints() {
    complaintsTableBody.innerHTML = "";
    let list = [...complaints];

    const search = searchComplaint.value.trim().toLowerCase();

    if (search) {
        list = list.filter(complaint =>
            String(complaint.title || "").toLowerCase().includes(search) ||
            String(complaint.student_name || "").toLowerCase().includes(search) ||
            String(complaint.category || "").toLowerCase().includes(search)
        );
    }

    if (statusFilter.value !== "all") {
        list = list.filter(
            complaint => complaint.status === statusFilter.value
        );
    }

    if (priorityFilter.value !== "all") {
        list = list.filter(
            complaint => complaint.priority === priorityFilter.value
        );
    }

    const recordCount = document.getElementById("recordCount");
    if (recordCount) {
        recordCount.textContent = `${list.length} Records`;
    }

    if (list.length === 0) {
        complaintsTableBody.innerHTML = `
            <tr>
                <td colspan="8" style="text-align:center;padding:40px;color:#6b7280;">
                    No complaints found
                </td>
            </tr>
        `;
        return;
    }

    list.forEach((complaint, index) => {
        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${index + 1}</td>
            <td>
                <strong>${escapeHTML(complaint.title)}</strong>
                <small>${escapeHTML(complaint.description || "")}</small>
            </td>
            <td>${escapeHTML(complaint.student_name || "Unknown")}</td>
            <td>${escapeHTML(complaint.category || "-")}</td>
            <td>
                <span class="priority-badge ${priorityClass(complaint.priority)}">
                    ${escapeHTML(complaint.priority || "Medium")}
                </span>
            </td>
            <td>${formatDate(complaint.complaint_date)}</td>
            <td>
                <select class="status-select" onchange="changeStatus(${complaint.id}, this.value)">
                    <option value="Pending" ${complaint.status === "Pending" ? "selected" : ""}>Pending</option>
                    <option value="In Progress" ${complaint.status === "In Progress" ? "selected" : ""}>In Progress</option>
                    <option value="Resolved" ${complaint.status === "Resolved" ? "selected" : ""}>Resolved</option>
                </select>
            </td>
            <td>
                <button class="action-btn edit" onclick="editComplaint(${complaint.id})">✏️</button>
                <button class="action-btn delete" onclick="deleteComplaint(${complaint.id})">🗑️</button>
            </td>
        `;

        complaintsTableBody.appendChild(row);
    });
}

// STATS
function updateStats() {
    const total = document.getElementById("totalComplaints");
    const pending = document.getElementById("pendingComplaints");
    const progress = document.getElementById("progressComplaints");
    const resolved = document.getElementById("resolvedComplaints");

    if (total) total.textContent = complaints.length;
    if (pending) {
        pending.textContent = complaints.filter(c => c.status === "Pending").length;
    }
    if (progress) {
        progress.textContent = complaints.filter(c => c.status === "In Progress").length;
    }
    if (resolved) {
        resolved.textContent = complaints.filter(c => c.status === "Resolved").length;
    }
}

// OPEN ADD MODAL
addComplaintBtn.addEventListener("click", async () => {
    await loadStudents();
    editingId = null;
    complaintForm.reset();
    complaintId.value = "";
    modalTitle.textContent = "Add Complaint";
    status.value = "Pending";
    setToday();
    complaintModal.classList.add("show");
});

// CLOSE MODAL
function closeComplaintModal() {
    complaintModal.classList.remove("show");
    editingId = null;
    complaintForm.reset();
    complaintId.value = "";
    modalTitle.textContent = "Add Complaint";
}

closeModal.addEventListener("click", closeComplaintModal);
cancelBtn.addEventListener("click", closeComplaintModal);

// SAVE COMPLAINT
complaintForm.addEventListener("submit", async event => {
    event.preventDefault();

    const selectedStudent = Number(studentId.value);

    if (!selectedStudent) {
        alert("Please select a student.");
        return;
    }

    const complaintData = {
        student_id: selectedStudent,
        title: complaintTitle.value.trim(),
        category: category.value,
        priority: priority.value,
        description: description.value.trim(),
        status: status.value,
        complaint_date: complaintDate.value
    };

    if (!complaintData.title) {
        alert("Please enter complaint title.");
        return;
    }

    try {
        let response;

        if (editingId) {
            response = await fetch(`${COMPLAINT_API}/${editingId}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(complaintData)
            });
        } else {
            response = await fetch(COMPLAINT_API, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(complaintData)
            });
        }

        const result = await response.json();
        console.log("Save response:", result);

        if (!response.ok || !result.success) {
            throw new Error(
                result.message || "Failed to save complaint"
            );
        }

        alert(
            editingId
                ? "Complaint updated successfully!"
                : "Complaint added successfully!"
        );

        closeComplaintModal();
        await loadComplaints();

    } catch (error) {
        console.error("Save error:", error);
        alert("Complaint save nahi hui.\n\n" + error.message);
    }
});

// EDIT COMPLAINT
async function editComplaint(id) {
    const complaint = complaints.find(
        c => Number(c.id) === Number(id)
    );

    if (!complaint) {
        alert("Complaint not found.");
        return;
    }

    await loadStudents();

    editingId = id;
    complaintId.value = id;
    modalTitle.textContent = "Edit Complaint";

    studentId.value = complaint.student_id;
    complaintTitle.value = complaint.title || "";
    category.value = complaint.category || "";
    priority.value = complaint.priority || "Medium";
    description.value = complaint.description || "";
    status.value = complaint.status || "Pending";
    complaintDate.value = formatInputDate(complaint.complaint_date);

    complaintModal.classList.add("show");
}

// CHANGE STATUS
async function changeStatus(id, newStatus) {
    const complaint = complaints.find(
        c => Number(c.id) === Number(id)
    );

    if (!complaint) return;

    try {
        const response = await fetch(`${COMPLAINT_API}/${id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                student_id: Number(complaint.student_id),
                title: complaint.title,
                category: complaint.category,
                priority: complaint.priority,
                description: complaint.description,
                status: newStatus,
                complaint_date: formatInputDate(
                    complaint.complaint_date
                )
            })
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(
                result.message || "Status update failed"
            );
        }

        await loadComplaints();

    } catch (error) {
        console.error("Status error:", error);

        alert(
            "Status update nahi hua.\n" +
            error.message
        );

        await loadComplaints();
    }
}

// DELETE COMPLAINT
async function deleteComplaint(id) {
    if (!confirm("Are you sure you want to delete this complaint?")) {
        return;
    }

    try {
        const response = await fetch(
            `${COMPLAINT_API}/${id}`,
            {
                method: "DELETE"
            }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(
                result.message || "Delete failed"
            );
        }

        alert("Complaint deleted successfully!");
        await loadComplaints();

    } catch (error) {
        console.error("Delete error:", error);

        alert(
            "Complaint delete nahi hui.\n" +
            error.message
        );
    }
}

// SEARCH
searchComplaint.addEventListener(
    "input",
    renderComplaints
);

// FILTERS
statusFilter.addEventListener(
    "change",
    renderComplaints
);

priorityFilter.addEventListener(
    "change",
    renderComplaints
);

// LOGOUT
const logoutBtn = document.getElementById("logoutBtn");

if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
        localStorage.removeItem("isLoggedIn");
        localStorage.removeItem("userRole");
        localStorage.removeItem("userEmail");
        window.location.href = "login.html";
    });
}

// MOBILE MENU
const menuBtn = document.getElementById("menuBtn");
const sidebar = document.getElementById("sidebar");

if (menuBtn && sidebar) {
    menuBtn.addEventListener("click", () => {
        sidebar.classList.toggle("show");
    });
}

// HELPERS
function priorityClass(value) {
    if (value === "High") return "high";
    if (value === "Low") return "low";
    return "medium";
}

function formatDate(value) {
    if (!value) return "-";

    const date = new Date(value);

    if (isNaN(date.getTime())) {
        return value;
    }

    return date.toLocaleDateString("en-IN");
}

function formatInputDate(value) {
    if (!value) return "";

    if (
        typeof value === "string" &&
        /^\d{4}-\d{2}-\d{2}$/.test(value)
    ) {
        return value;
    }

    const date = new Date(value);

    if (isNaN(date.getTime())) {
        return "";
    }

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function escapeHTML(value) {
    if (value === null || value === undefined) {
        return "";
    }

    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}