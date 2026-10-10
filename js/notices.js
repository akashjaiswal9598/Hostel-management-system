// ===============================
// Authentication Check
// ===============================
if (localStorage.getItem("isLoggedIn") !== "true") {
    window.location.href = "login.html";
}
// ===============================
// API
// ===============================
const NOTICE_API = "http://localhost:5000/api/notices";
let notices = [];
let editingId = null;
// ===============================
// DOM Elements
// ===============================
const modal = document.getElementById("noticeModal");
const form = document.getElementById("noticeForm");
const noticeList = document.getElementById("noticeList");
const addNoticeBtn = document.getElementById("addNoticeBtn");
const closeModalBtn = document.getElementById("closeModal");
const cancelBtn = document.getElementById("cancelBtn");
const searchNotice = document.getElementById("searchNotice");
const categoryFilter = document.getElementById("categoryFilter");
const noticeFilter = document.getElementById("noticeFilter");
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
// Today's Date
// ===============================
function getToday() {
    return new Date()
        .toISOString()
        .split("T")[0];
}
// ===============================
// Check Expiry
// ===============================
function isExpired(notice) {
    if (!notice.expiryDate) {
        return false;
    }
    return notice.expiryDate < getToday();
}
// ===============================
// Format Date
// ===============================
function formatDate(date) {
    if (!date) {
        return "-";
    }
    const d = new Date(date);
    if (isNaN(d.getTime())) {
        return date;
    }
    return d.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
}
// ===============================
// Load Notices From MySQL
// ===============================
async function loadNotices() {
    try {
        const response = await fetch(NOTICE_API);
        if (!response.ok) {
            throw new Error("Server error: " + response.status);
        }
        const result = await response.json();
        if (!result.success) {
            throw new Error(result.message || "Failed to load notices");
        }
        notices = result.data.map(notice => ({
            id: notice.id,
            title: notice.title,
            category: notice.category,
            noticeDate: notice.notice_date,
            expiryDate: notice.expiry_date,
            priority: notice.priority,
            description: notice.description,
            createdAt: notice.created_at
        }));
        renderNotices();
    } catch (error) {
        console.error("Load notices error:", error);
        noticeList.innerHTML = `
            <div class="empty-notices">
                <div class="empty-icon">⚠️</div>
                <h3>Failed to load notices</h3>
                <p>Please make sure the backend server is running.</p>
            </div>
        `;
        updateStats();
    }
}
// ===============================
// Render Notices
// ===============================
function renderNotices() {
    const search = searchNotice.value.toLowerCase().trim();
    const selectedCategory = categoryFilter.value;
    const selectedFilter = noticeFilter.value;
    let filtered = notices.filter(notice => {
        const matchesSearch =
            notice.title.toLowerCase().includes(search) ||
            notice.description.toLowerCase().includes(search);
        const matchesCategory =
            selectedCategory === "all" ||
            notice.category === selectedCategory;
        let matchesFilter = true;
        if (selectedFilter === "Important") {
            matchesFilter = notice.priority === "Important";
        } else if (selectedFilter === "Active") {
            matchesFilter = !isExpired(notice);
        } else if (selectedFilter === "Expired") {
            matchesFilter = isExpired(notice);
        }
        return matchesSearch && matchesCategory && matchesFilter;
    });
    filtered.sort((a, b) => {
        if (a.priority === "Important" && b.priority !== "Important") {
            return -1;
        }
        if (b.priority === "Important" && a.priority !== "Important") {
            return 1;
        }
        return new Date(b.noticeDate) - new Date(a.noticeDate);
    });
    noticeList.innerHTML = "";
    if (filtered.length === 0) {
        noticeList.innerHTML = `
            <div class="empty-notices">
                <div class="empty-icon">📢</div>
                <h3>No notices found</h3>
                <p>Create a notice or change your filters.</p>
            </div>
        `;
        updateStats();
        return;
    }
    filtered.forEach(notice => {
        const expired = isExpired(notice);
        const statusBadge = expired
            ? `
                <span class="notice-badge expired-badge">
                    Expired
                </span>
              `
            : `
                <span class="notice-badge active-badge">
                    Active
                </span>
              `;
        const importantBadge =
            notice.priority === "Important"
            ? `
                <span class="notice-badge important-badge">
                    ⭐ Important
                </span>
              `
            : "";
        const item = document.createElement("div");
        item.className = "notice-item";
        item.innerHTML = `
            <div class="notice-top">
                <div class="notice-title-area">
                    <div class="notice-icon">
                        📢
                    </div>
                    <div>
                        <h3 class="notice-title">
                            ${escapeHTML(notice.title)}
                        </h3>
                        <div class="notice-meta">
                            Published:
                            ${formatDate(notice.noticeDate)}
                            ${
                                notice.expiryDate
                                    ? ` • Expires:
                                       ${formatDate(notice.expiryDate)}`
                                    : ""
                            }
                        </div>
                    </div>
                </div>
                <div class="notice-badges">
                    <span class="notice-badge category-badge">
                        ${escapeHTML(notice.category)}
                    </span>
                    ${importantBadge}
                    ${statusBadge}
                </div>
            </div>
            <div class="notice-description">
                ${escapeHTML(notice.description)}
            </div>
            <div class="notice-item-actions">
                <button
                    class="notice-action-btn notice-edit"
                    onclick="editNotice(${notice.id})"
                >
                    ✏️ Edit
                </button>
                <button
                    class="notice-action-btn notice-delete"
                    onclick="deleteNotice(${notice.id})"
                >
                    🗑️ Delete
                </button>
            </div>
        `;
        noticeList.appendChild(item);
    });
    updateStats();
}
// ===============================
// Statistics
// ===============================
function updateStats() {
    const total = notices.length;
    const active = notices.filter(notice => !isExpired(notice)).length;
    const important = notices.filter(notice => notice.priority === "Important").length;
    const expired = notices.filter(notice => isExpired(notice)).length;
    const totalElement = document.getElementById("totalNotices");
    const activeElement = document.getElementById("activeNotices");
    const importantElement = document.getElementById("importantNotices");
    const expiredElement = document.getElementById("expiredNotices");
    if (totalElement) {
        totalElement.textContent = total;
    }
    if (activeElement) {
        activeElement.textContent = active;
    }
    if (importantElement) {
        importantElement.textContent = important;
    }
    if (expiredElement) {
        expiredElement.textContent = expired;
    }
}
// ===============================
// Open Modal
// ===============================
function openModal() {
    modal.classList.add("show");
}
// ===============================
// Close Modal
// ===============================
function closeModal() {
    modal.classList.remove("show");
    form.reset();
    editingId = null;
    document.getElementById("modalTitle").textContent = "Create Notice";
}
// ===============================
// Add Notice Button
// ===============================
addNoticeBtn.addEventListener("click", () => {
    closeModal();
    document.getElementById("noticeDate").value = getToday();
    document.getElementById("priority").value = "Normal";
    openModal();
});
// ===============================
// Close Modal
// ===============================
closeModalBtn.addEventListener("click", closeModal);
cancelBtn.addEventListener("click", closeModal);
modal.addEventListener("click", event => {
    if (event.target === modal) {
        closeModal();
    }
});
// ===============================
// Save Notice
// ===============================
form.addEventListener("submit", async event => {
    event.preventDefault();
    const title = document.getElementById("noticeTitle").value.trim();
    const category = document.getElementById("category").value;
    const noticeDate = document.getElementById("noticeDate").value;
    const expiryDate = document.getElementById("expiryDate").value;
    const priority = document.getElementById("priority").value;
    const description = document.getElementById("description").value.trim();
    if (!title || !category || !noticeDate || !description) {
        alert("Please fill all required fields.");
        return;
    }
    if (expiryDate && expiryDate < noticeDate) {
        alert("Expiry date cannot be before notice date.");
        return;
    }
    const noticeData = {
        title: title,
        category: category,
        notice_date: noticeDate,
        expiry_date: expiryDate || null,
        priority: priority || "Normal",
        description: description
    };
    try {
        let response;
        if (editingId) {
            response = await fetch(`${NOTICE_API}/${editingId}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(noticeData)
            });
        } else {
            response = await fetch(NOTICE_API, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(noticeData)
            });
        }
        const result = await response.json();
        if (!response.ok || !result.success) {
            throw new Error(result.message || "Failed to save notice");
        }
        if (editingId) {
            alert("Notice updated successfully.");
        } else {
            alert("Notice created successfully.");
        }
        closeModal();
        await loadNotices();
    } catch (error) {
        console.error("Save notice error:", error);
        alert("Failed to save notice: " + error.message);
    }
});
// ===============================
// Edit Notice
// ===============================
window.editNotice = function(id) {
    const notice = notices.find(item => Number(item.id) === Number(id));
    if (!notice) {
        return;
    }
    editingId = id;
    document.getElementById("modalTitle").textContent = "Edit Notice";
    document.getElementById("noticeTitle").value = notice.title;
    document.getElementById("category").value = notice.category;
    document.getElementById("noticeDate").value = notice.noticeDate;
    document.getElementById("expiryDate").value = notice.expiryDate || "";
    document.getElementById("priority").value = notice.priority;
    document.getElementById("description").value = notice.description;
    openModal();
};
// ===============================
// Delete Notice
// ===============================
window.deleteNotice = async function(id) {
    const notice = notices.find(item => Number(item.id) === Number(id));
    if (!notice) {
        return;
    }
    const confirmed = confirm(`Delete notice "${notice.title}"?`);
    if (!confirmed) {
        return;
    }
    try {
        const response = await fetch(`${NOTICE_API}/${id}`, {
            method: "DELETE"
        });
        const result = await response.json();
        if (!response.ok || !result.success) {
            throw new Error(result.message || "Failed to delete notice");
        }
        alert("Notice deleted successfully.");
        await loadNotices();
    } catch (error) {
        console.error("Delete notice error:", error);
        alert("Failed to delete notice: " + error.message);
    }
};
// ===============================
// Filters
// ===============================
searchNotice.addEventListener("input", renderNotices);
categoryFilter.addEventListener("change", renderNotices);
noticeFilter.addEventListener("change", renderNotices);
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
loadNotices();