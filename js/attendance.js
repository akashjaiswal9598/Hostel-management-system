// ===============================
// Authentication Check
// ===============================
if (localStorage.getItem("isLoggedIn") !== "true") {
    window.location.href = "login.html";
}

// ===============================
// API URLs
// ===============================
const STUDENT_API = "http://localhost:5000/api/students";
const ATTENDANCE_API = "http://localhost:5000/api/attendance";

// ===============================
// Data
// ===============================
let students = [];
let attendance = [];

// ===============================
// DOM Elements
// ===============================
const attendanceDate = document.getElementById("attendanceDate");
const searchStudent = document.getElementById("searchStudent");
const courseFilter = document.getElementById("courseFilter");
const attendanceFilter = document.getElementById("attendanceFilter");
const tableBody = document.getElementById("attendanceTableBody");
const saveAttendanceBtn = document.getElementById("saveAttendanceBtn");

// ===============================
// Today's Date
// ===============================
function getToday() {
    const date = new Date();
    return date.toISOString().split("T")[0];
}

if (attendanceDate) {
    attendanceDate.value = getToday();
}

// ===============================
// Escape HTML
// ===============================
function escapeHTML(value) {
    if (value === undefined || value === null) {
        return "";
    }

    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

// ===============================
// Load Students From MySQL
// ===============================
async function loadStudents() {
    try {
        const response = await fetch(STUDENT_API);
        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(
                result.message || "Failed to fetch students"
            );
        }

        students = (result.data || []).map(student => ({
            id: student.id,
            name: student.name || "",
            rollNumber: student.roll_number || "",
            phone: student.phone || "",
            course: student.course || "",
            year: student.year || "",
            room: student.room || "",
            bed: student.bed || ""
        }));

        loadCourses();

    } catch (error) {
        console.error("Load students error:", error);
        students = [];
        alert("Failed to load students from database.");
    }
}

// ===============================
// Load Attendance From MySQL
// ===============================
async function loadAttendance() {
    try {
        const response = await fetch(ATTENDANCE_API);
        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(
                result.message || "Failed to fetch attendance"
            );
        }

        attendance = (result.attendance || []).map(record => ({
            id: record.id,
            studentId: record.student_id,
            studentName: record.student_name,
            date: formatDatabaseDate(record.attendance_date),
            status: record.status
        }));

        renderAttendance();

    } catch (error) {
        console.error("Load attendance error:", error);

        attendance = [];
        renderAttendance();

        alert("Failed to load attendance from database.");
    }
}

// ===============================
// Format Database Date
// ===============================
function formatDatabaseDate(date) {
    if (!date) {
        return "";
    }

    if (typeof date === "string") {
        return date.substring(0, 10);
    }

    return new Date(date)
        .toISOString()
        .split("T")[0];
}

// ===============================
// Load Courses
// ===============================
function loadCourses() {
    if (!courseFilter) {
        return;
    }

    const courses = [
        ...new Set(
            students
                .map(student => student.course)
                .filter(Boolean)
        )
    ];

    courseFilter.innerHTML =
        `<option value="all">All Courses</option>`;

    courses.forEach(course => {
        const option = document.createElement("option");

        option.value = course;
        option.textContent = course;

        courseFilter.appendChild(option);
    });
}

// ===============================
// Get Student Status
// ===============================
function getStudentStatus(studentId, date) {
    const record = attendance.find(
        item =>
            String(item.studentId) === String(studentId) &&
            item.date === date
    );

    if (!record) {
        return "Not Marked";
    }

    return record.status;
}

// ===============================
// Overall Attendance
// ===============================
function getOverallAttendance(studentId) {
    const records = attendance.filter(
        item =>
            String(item.studentId) === String(studentId)
    );

    if (records.length === 0) {
        return 0;
    }

    const present = records.filter(
        item => item.status === "Present"
    ).length;

    return Math.round(
        (present / records.length) * 100
    );
}

// ===============================
// Percentage Class
// ===============================
function getPercentageClass(percentage) {
    if (percentage >= 75) {
        return "percentage-good";
    }

    if (percentage >= 50) {
        return "percentage-medium";
    }

    return "percentage-low";
}

// ===============================
// Render Attendance
// ===============================
function renderAttendance() {
    if (!attendanceDate || !searchStudent || !courseFilter || !attendanceFilter || !tableBody) {
        return;
    }

    const selectedDate = attendanceDate.value;

    const search = searchStudent.value
        .toLowerCase()
        .trim();

    const selectedCourse = courseFilter.value;
    const selectedFilter = attendanceFilter.value;

    const filteredStudents = students.filter(student => {
        const matchesSearch =
            String(student.name || "")
                .toLowerCase()
                .includes(search) ||
            String(student.rollNumber || "")
                .toLowerCase()
                .includes(search) ||
            String(student.phone || "")
                .includes(search);

        const matchesCourse =
            selectedCourse === "all" ||
            student.course === selectedCourse;

        const status = getStudentStatus(
            student.id,
            selectedDate
        );

        const matchesStatus =
            selectedFilter === "all" ||
            status === selectedFilter;

        return (
            matchesSearch &&
            matchesCourse &&
            matchesStatus
        );
    });

    tableBody.innerHTML = "";

    if (filteredStudents.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="7">
                    <div class="empty-attendance">
                        No students found
                    </div>
                </td>
            </tr>
        `;

        updateStats(selectedDate);
        return;
    }

    filteredStudents.forEach((student, index) => {
        const status = getStudentStatus(
            student.id,
            selectedDate
        );

        const percentage = getOverallAttendance(
            student.id
        );

        const percentageClass =
            getPercentageClass(percentage);

        const statusHTML = `
            <div class="attendance-status">
                <button
                    type="button"
                    class="attendance-btn present-btn ${
                        status === "Present"
                            ? "selected"
                            : ""
                    }"
                    onclick="setAttendance('${student.id}', 'Present')"
                >
                    ✓ Present
                </button>

                <button
                    type="button"
                    class="attendance-btn absent-btn ${
                        status === "Absent"
                            ? "selected"
                            : ""
                    }"
                    onclick="setAttendance('${student.id}', 'Absent')"
                >
                    ✕ Absent
                </button>
            </div>
        `;

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${index + 1}</td>

            <td>
                <div class="student-info">
                    <div class="student-avatar">
                        ${escapeHTML(
                            student.name
                                ? student.name.charAt(0).toUpperCase()
                                : "S"
                        )}
                    </div>

                    <div class="student-name">
                        ${escapeHTML(student.name)}
                    </div>
                </div>
            </td>

            <td>
                ${escapeHTML(student.rollNumber)}
            </td>

            <td>
                ${escapeHTML(student.course)}
            </td>

            <td>
                ${escapeHTML(student.room || "-")}
            </td>

            <td>
                ${statusHTML}
            </td>

            <td>
                <span
                    class="attendance-percentage ${percentageClass}"
                >
                    ${percentage}%
                </span>
            </td>
        `;

        tableBody.appendChild(row);
    });

    updateStats(selectedDate);

    const selectedDateText =
        document.getElementById("selectedDateText");

    if (selectedDateText) {
        selectedDateText.textContent =
            `Attendance for ${formatDate(selectedDate)}`;
    }
}

// ===============================
// Set Attendance
// ===============================
window.setAttendance = async function(studentId, status) {
    const selectedDate = attendanceDate.value;

    const student = students.find(
        item =>
            String(item.id) === String(studentId)
    );

    if (!student) {
        return;
    }

    const existing = attendance.find(
        item =>
            String(item.studentId) === String(studentId) &&
            item.date === selectedDate
    );

    try {
        let response;

        // ===============================
        // UPDATE EXISTING RECORD
        // ===============================
        if (existing) {
            response = await fetch(
                `${ATTENDANCE_API}/${existing.id}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        student_id: Number(student.id),
                        attendance_date: selectedDate,
                        status: status
                    })
                }
            );
        }

        // ===============================
        // CREATE NEW RECORD
        // ===============================
        else {
            response = await fetch(
                ATTENDANCE_API,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        student_id: Number(student.id),
                        attendance_date: selectedDate,
                        status: status
                    })
                }
            );
        }

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(
                result.message ||
                "Failed to save attendance"
            );
        }

        // ===============================
        // UPDATE LOCAL DATA
        // ===============================
        if (existing) {
            existing.status = status;
        } else {
            attendance.push({
                id:
                    result.id ||
                    result.data?.id ||
                    result.attendance?.id,

                studentId: Number(student.id),

                studentName: student.name,

                date: selectedDate,

                status: status
            });
        }

        // ===============================
        // REFRESH SCREEN
        // ===============================
        renderAttendance();

    } catch (error) {
        console.error(
            "Set attendance error:",
            error
        );

        alert(
            error.message ||
            "Failed to save attendance"
        );
    }
};

// ===============================
// Statistics
// ===============================
function updateStats(date) {
    const total = students.length;

    const present = students.filter(
        student =>
            getStudentStatus(
                student.id,
                date
            ) === "Present"
    ).length;

    const absent = students.filter(
        student =>
            getStudentStatus(
                student.id,
                date
            ) === "Absent"
    ).length;

    const marked = present + absent;

    const percentage =
        marked === 0
            ? 0
            : Math.round(
                (present / marked) * 100
            );

    const totalStudents =
        document.getElementById("totalStudents");

    const presentCount =
        document.getElementById("presentCount");

    const absentCount =
        document.getElementById("absentCount");

    const attendancePercentage =
        document.getElementById("attendancePercentage");

    if (totalStudents) {
        totalStudents.textContent = total;
    }

    if (presentCount) {
        presentCount.textContent = present;
    }

    if (absentCount) {
        absentCount.textContent = absent;
    }

    if (attendancePercentage) {
        attendancePercentage.textContent =
            `${percentage}%`;
    }
}

// ===============================
// Date Formatting
// ===============================
function formatDate(date) {
    if (!date) {
        return "";
    }

    const d = new Date(
        `${date}T00:00:00`
    );

    return d.toLocaleDateString(
        "en-IN",
        {
            day: "2-digit",
            month: "short",
            year: "numeric"
        }
    );
}

// ===============================
// Save Button
// ===============================
if (saveAttendanceBtn) {
    saveAttendanceBtn.addEventListener(
        "click",
        async () => {
            await loadAttendance();

            alert(
                "Attendance saved successfully!"
            );
        }
    );
}

// ===============================
// Filters
// ===============================
if (attendanceDate) {
    attendanceDate.addEventListener(
        "change",
        renderAttendance
    );
}

if (searchStudent) {
    searchStudent.addEventListener(
        "input",
        renderAttendance
    );
}

if (courseFilter) {
    courseFilter.addEventListener(
        "change",
        renderAttendance
    );
}

if (attendanceFilter) {
    attendanceFilter.addEventListener(
        "change",
        renderAttendance
    );
}

// ===============================
// Mobile Sidebar
// ===============================
const menuBtn =
    document.getElementById("menuBtn");

const sidebar =
    document.getElementById("sidebar");

if (menuBtn && sidebar) {
    menuBtn.addEventListener(
        "click",
        () => {
            sidebar.classList.toggle("open");
        }
    );
}

// ===============================
// Logout
// ===============================
const logoutBtn =
    document.getElementById("logoutBtn");

if (logoutBtn) {
    logoutBtn.addEventListener(
        "click",
        () => {
            localStorage.removeItem("isLoggedIn");
            localStorage.removeItem("userRole");
            localStorage.removeItem("userEmail");

            window.location.href =
                "login.html";
        }
    );
}

// ===============================
// Initial Load
// ===============================
async function initializeAttendance() {
    await loadStudents();
    await loadAttendance();
}

initializeAttendance();