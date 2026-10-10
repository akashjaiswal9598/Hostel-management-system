// ===============================
// Authentication
// ===============================
if (localStorage.getItem("isLoggedIn") !== "true") {
    window.location.href = "login.html";
}
// ===============================
// API
// ===============================
const MESS_API = "http://localhost:5000/api/mess";
const STUDENT_API = "http://localhost:5000/api/students";
// ===============================
// Data
// ===============================
let students = [];
let menus = [];
let messAttendance = [];
let editingMenuId = null;
// ===============================
// DOM Elements
// ===============================
const messDate = document.getElementById("messDate");
const mealGrid = document.getElementById("mealGrid");
const attendanceBody = document.getElementById("messAttendanceBody");
const searchStudent = document.getElementById("searchMessStudent");
const menuModal = document.getElementById("menuModal");
const menuForm = document.getElementById("menuForm");
// ===============================
// Date
// ===============================
function getToday() {
    return new Date().toISOString().split("T")[0];
}
messDate.value = getToday();
// ===============================
// Escape HTML
// ===============================
function escapeHTML(value) {
    if (value === undefined || value === null) return "";
    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}
// ===============================
// Load Students
// ===============================
async function loadStudents() {
    const response = await fetch(STUDENT_API);
    const result = await response.json();
    if (!result.success) {
        throw new Error(result.message || "Failed to load students");
    }
    students = result.data.map(student => ({
        id: student.id,
        name: student.name,
        rollNumber: student.roll_number,
        room: student.room,
        course: student.course,
        year: student.year,
        status: student.status
    }));
}
// ===============================
// Load Menus
// ===============================
async function loadMenus() {
    const response = await fetch(`${MESS_API}/menu`);
    const result = await response.json();
    if (!result.success) {
        throw new Error(result.message || "Failed to load menus");
    }
    menus = result.data.map(menu => ({
        id: menu.id,
        date: menu.menu_date,
        mealType: menu.meal_type,
        items: menu.items,
        startTime: menu.start_time ? String(menu.start_time).slice(0, 5) : "",
        endTime: menu.end_time ? String(menu.end_time).slice(0, 5) : ""
    }));
}
// ===============================
// Load Mess Attendance
// ===============================
async function loadMessAttendance() {
    const response = await fetch(`${MESS_API}/attendance`);
    const result = await response.json();
    if (!result.success) {
        throw new Error(result.message || "Failed to load mess attendance");
    }
    messAttendance = result.data.map(record => ({
        id: record.id,
        studentId: record.student_id,
        studentName: record.student_name,
        date: record.meal_date,
        mealType: record.meal_type,
        taken: Boolean(record.taken)
    }));
}
// ===============================
// Load All Data
// ===============================
async function loadAllData() {
    try {
        await Promise.all([
            loadStudents(),
            loadMenus(),
            loadMessAttendance()
        ]);
        renderMenu();
        renderMessAttendance();
    } catch (error) {
        console.error("Mess loading error:", error);
        alert("Failed to load mess data from database.");
    }
}
// ===============================
// Get Menu
// ===============================
function getMenu(mealType, date) {
    return menus.find(menu =>
        String(menu.date).slice(0, 10) === date &&
        menu.mealType === mealType
    );
}
// ===============================
// Render Menu
// ===============================
function renderMenu() {
    const date = messDate.value;
    document.getElementById("menuDateText").textContent = `Menu for ${formatDate(date)}`;
    const mealTypes = ["Breakfast", "Lunch", "Dinner"];
    mealGrid.innerHTML = "";
    let totalMenuCount = 0;
    mealTypes.forEach(mealType => {
        const menu = getMenu(mealType, date);
        if (menu) totalMenuCount++;
        let icon = "🍽️";
        if (mealType === "Breakfast") icon = "🍳";
        if (mealType === "Lunch") icon = "🍛";
        if (mealType === "Dinner") icon = "🍲";
        const card = document.createElement("div");
        card.className = "meal-card";
        if (menu) {
            card.innerHTML = `
                <div class="meal-card-header">
                    <div class="meal-title">
                        <div class="meal-title-icon">${icon}</div>
                        <div>
                            <h3>${mealType}</h3>
                            <div class="meal-time">
                                ${menu.startTime && menu.endTime ? `${escapeHTML(menu.startTime)} - ${escapeHTML(menu.endTime)}` : "Time not set"}
                            </div>
                        </div>
                    </div>
                </div>
                <div class="meal-items">${escapeHTML(menu.items)}</div>
                <div class="meal-actions">
                    <button class="meal-action-btn meal-edit" onclick="editMenu('${menu.id}')">✏️ Edit</button>
                    <button class="meal-action-btn meal-delete" onclick="deleteMenu('${menu.id}')">🗑️ Delete</button>
                </div>
            `;
        } else {
            card.innerHTML = `
                <div class="meal-card-header">
                    <div class="meal-title">
                        <div class="meal-title-icon">${icon}</div>
                        <div>
                            <h3>${mealType}</h3>
                            <div class="meal-time">No menu added</div>
                        </div>
                    </div>
                </div>
                <div class="meal-items">Menu not available for this meal.</div>
                <div class="meal-actions">
                    <button class="meal-action-btn meal-edit" onclick="quickAddMenu('${mealType}')">+ Add Menu</button>
                </div>
            `;
        }
        mealGrid.appendChild(card);
    });
    updateMenuStats(date);
}
// ===============================
// Menu Stats
// ===============================
function updateMenuStats(date) {
    const breakfast = getMenu("Breakfast", date);
    const lunch = getMenu("Lunch", date);
    const dinner = getMenu("Dinner", date);
    document.getElementById("breakfastCount").textContent = breakfast ? 1 : 0;
    document.getElementById("lunchCount").textContent = lunch ? 1 : 0;
    document.getElementById("dinnerCount").textContent = dinner ? 1 : 0;
    const totalMeals = students.length * ((breakfast ? 1 : 0) + (lunch ? 1 : 0) + (dinner ? 1 : 0));
    document.getElementById("totalMeals").textContent = totalMeals;
}
// ===============================
// Render Mess Attendance
// ===============================
function renderMessAttendance() {
    const date = messDate.value;
    const search = searchStudent.value.toLowerCase().trim();
    const filteredStudents = students.filter(student => {
        return student.name.toLowerCase().includes(search) ||
            String(student.rollNumber).toLowerCase().includes(search) ||
            String(student.room || "").toLowerCase().includes(search);
    });
    attendanceBody.innerHTML = "";
    if (filteredStudents.length === 0) {
        attendanceBody.innerHTML = `
            <tr>
                <td colspan="7" style="text-align:center; padding:40px;">
                    No students found
                </td>
            </tr>
        `;
        return;
    }
    filteredStudents.forEach((student, index) => {
        const breakfast = getMealStatus(student.id, date, "Breakfast");
        const lunch = getMealStatus(student.id, date, "Lunch");
        const dinner = getMealStatus(student.id, date, "Dinner");
        const total = [breakfast, lunch, dinner].filter(Boolean).length;
        const row = document.createElement("tr");
        row.innerHTML = `
            <td>${index + 1}</td>
            <td>
                <strong>${escapeHTML(student.name)}</strong>
                <br>
                <small>${escapeHTML(student.rollNumber)}</small>
            </td>
            <td>${escapeHTML(student.room || "-")}</td>
            <td>
                <button class="meal-check ${breakfast ? "checked" : ""}" onclick="toggleMeal('${student.id}', 'Breakfast')">
                    ${breakfast ? "✓" : "—"}
                </button>
            </td>
            <td>
                <button class="meal-check ${lunch ? "checked" : ""}" onclick="toggleMeal('${student.id}', 'Lunch')">
                    ${lunch ? "✓" : "—"}
                </button>
            </td>
            <td>
                <button class="meal-check ${dinner ? "checked" : ""}" onclick="toggleMeal('${student.id}', 'Dinner')">
                    ${dinner ? "✓" : "—"}
                </button>
            </td>
            <td><span class="total-meals">${total}</span></td>
        `;
        attendanceBody.appendChild(row);
    });
}
// ===============================
// Get Meal Status
// ===============================
function getMealStatus(studentId, date, mealType) {
    return messAttendance.some(record =>
        String(record.studentId) === String(studentId) &&
        String(record.date).slice(0, 10) === date &&
        record.mealType === mealType &&
        record.taken === true
    );
}
// ===============================
// Toggle Meal
// ===============================
window.toggleMeal = async function(studentId, mealType) {
    const date = messDate.value;
    const existing = messAttendance.find(record =>
        String(record.studentId) === String(studentId) &&
        String(record.date).slice(0, 10) === date &&
        record.mealType === mealType
    );
    try {
        if (existing) {
            const response = await fetch(`${MESS_API}/attendance/${existing.id}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    taken: !existing.taken
                })
            });
            const result = await response.json();
            if (!result.success) {
                throw new Error(result.message);
            }
        } else {
            const student = students.find(s => String(s.id) === String(studentId));
            if (!student) return;
            const response = await fetch(`${MESS_API}/attendance`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    student_id: student.id,
                    student_name: student.name,
                    meal_date: date,
                    meal_type: mealType,
                    taken: true
                })
            });
            const result = await response.json();
            if (!result.success) {
                throw new Error(result.message);
            }
        }
        await loadMessAttendance();
        renderMessAttendance();
    } catch (error) {
        console.error("Meal toggle error:", error);
        alert(error.message || "Failed to update meal attendance.");
    }
};
// ===============================
// Open Menu Modal
// ===============================
function openMenuModal() {
    menuModal.classList.add("show");
}
// ===============================
// Close Menu Modal
// ===============================
function closeMenuModal() {
    menuModal.classList.remove("show");
    menuForm.reset();
    editingMenuId = null;
    document.getElementById("menuModalTitle").textContent = "Add Menu";
}
// ===============================
// Add Menu
// ===============================
document.getElementById("addMenuBtn").addEventListener("click", () => {
    closeMenuModal();
    document.getElementById("mealType").value = "";
    openMenuModal();
});
// ===============================
// Quick Add Menu
// ===============================
window.quickAddMenu = function(mealType) {
    closeMenuModal();
    document.getElementById("mealType").value = mealType;
    openMenuModal();
};
// ===============================
// Close Modal
// ===============================
document.getElementById("closeMenuModal").addEventListener("click", closeMenuModal);
document.getElementById("cancelMenuBtn").addEventListener("click", closeMenuModal);
menuModal.addEventListener("click", event => {
    if (event.target === menuModal) closeMenuModal();
});
// ===============================
// Save Menu
// ===============================
menuForm.addEventListener("submit", async event => {
    event.preventDefault();
    const mealType = document.getElementById("mealType").value;
    const items = document.getElementById("menuItems").value.trim();
    const startTime = document.getElementById("startTime").value;
    const endTime = document.getElementById("endTime").value;
    if (!mealType || !items) {
        alert("Please fill all required fields.");
        return;
    }
    try {
        const body = {
            menu_date: messDate.value,
            meal_type: mealType,
            items: items,
            start_time: startTime || null,
            end_time: endTime || null
        };
        let response;
        if (editingMenuId) {
            response = await fetch(`${MESS_API}/menu/${editingMenuId}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(body)
            });
        } else {
            response = await fetch(`${MESS_API}/menu`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(body)
            });
        }
        const result = await response.json();
        if (!result.success) {
            throw new Error(result.message);
        }
        alert(editingMenuId ? "Menu updated successfully." : "Menu added successfully.");
        closeMenuModal();
        await loadMenus();
        renderMenu();
    } catch (error) {
        console.error("Save menu error:", error);
        alert(error.message || "Failed to save menu.");
    }
});
// ===============================
// Edit Menu
// ===============================
window.editMenu = function(id) {
    const menu = menus.find(item => String(item.id) === String(id));
    if (!menu) return;
    editingMenuId = menu.id;
    document.getElementById("menuModalTitle").textContent = "Edit Menu";
    document.getElementById("mealType").value = menu.mealType;
    document.getElementById("menuItems").value = menu.items;
    document.getElementById("startTime").value = menu.startTime || "";
    document.getElementById("endTime").value = menu.endTime || "";
    openMenuModal();
};
// ===============================
// Delete Menu
// ===============================
window.deleteMenu = async function(id) {
    const menu = menus.find(item => String(item.id) === String(id));
    if (!menu) return;
    const confirmed = confirm(`Delete ${menu.mealType} menu?`);
    if (!confirmed) return;
    try {
        const response = await fetch(`${MESS_API}/menu/${id}`, {
            method: "DELETE"
        });
        const result = await response.json();
        if (!result.success) {
            throw new Error(result.message);
        }
        await loadMenus();
        renderMenu();
        alert("Menu deleted successfully.");
    } catch (error) {
        console.error("Delete menu error:", error);
        alert(error.message || "Failed to delete menu.");
    }
};
// ===============================
// Date Change
// ===============================
messDate.addEventListener("change", () => {
    renderMenu();
    renderMessAttendance();
});
// ===============================
// Search
// ===============================
searchStudent.addEventListener("input", renderMessAttendance);
// ===============================
// Format Date
// ===============================
function formatDate(date) {
    const d = new Date(date);
    return d.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
}
// ===============================
// Mobile Sidebar
// ===============================
const menuBtn = document.getElementById("menuBtn");
const sidebar = document.getElementById("sidebar");
if (menuBtn) {
    menuBtn.addEventListener("click", () => {
        sidebar.classList.toggle("open");
    });
}
// ===============================
// Logout
// ===============================
const logoutBtn = document.getElementById("logoutBtn");
if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
        localStorage.removeItem("isLoggedIn");
        localStorage.removeItem("userRole");
        localStorage.removeItem("userEmail");
        window.location.href = "login.html";
    });
}
// ===============================
// Initial Load
// ===============================
loadAllData();