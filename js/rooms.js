// ==========================================
// LOGIN CHECK
// ==========================================
if (localStorage.getItem("isLoggedIn") !== "true") {
    window.location.href = "login.html";
}

// ==========================================
// API
// ==========================================
const API_URL = "http://localhost:5000/api/rooms";
const STUDENTS_API_URL = "http://localhost:5000/api/students";
let rooms = [];

// ==========================================
// ELEMENTS
// ==========================================
const modal = document.getElementById("roomModal");
const form = document.getElementById("roomForm");
const roomsGrid = document.getElementById("roomsGrid");
const emptyRooms = document.getElementById("emptyRooms");
const viewRoomModal = document.getElementById("viewRoomModal");
const viewRoomTitle = document.getElementById("viewRoomTitle");
const viewRoomSubtitle = document.getElementById("viewRoomSubtitle");
const roomStudentsList = document.getElementById("roomStudentsList");

// ==========================================
// LOAD ROOMS FROM MYSQL
// ==========================================
async function loadRooms() {
    try {
        const response = await fetch(API_URL);
        if (!response.ok) {
            throw new Error("Failed to fetch rooms");
        }
        const result = await response.json();
        if (!result.success) {
            throw new Error(result.message || "Failed to load rooms");
        }
        rooms = result.data.map(room => ({
            id: String(room.id),
            roomNumber: room.room_number || "",
            floor: room.floor || "",
            roomType: room.room_type || "",
            beds: Number(room.beds) || 0,
            occupiedBeds: Number(room.occupied_beds) || 0
        }));
        renderRooms();
    } catch (error) {
        console.error("Load rooms error:", error);
        roomsGrid.innerHTML = "";
        emptyRooms.style.display = "block";
        emptyRooms.innerHTML = `
            <p>Failed to load rooms.</p>
            <small>Make sure the backend server is running.</small>
        `;
        updateStatistics();
    }
}

// ==========================================
// RENDER ROOMS
// ==========================================
function renderRooms(list = rooms) {
    roomsGrid.innerHTML = "";
    if (list.length === 0) {
        emptyRooms.style.display = "block";
        updateStatistics();
        return;
    }
    emptyRooms.style.display = "none";
    list.forEach(room => {
        const beds = Number(room.beds) || 0;
        const occupied = Number(room.occupiedBeds) || 0;
        const vacant = Math.max(beds - occupied, 0);
        const percentage = beds > 0 ? Math.min((occupied / beds) * 100, 100) : 0;
        const isFull = occupied >= beds;
        const status = isFull ? "Full" : "Available";
        const statusClass = isFull ? "status-full" : "status-available";
        const card = document.createElement("div");
        card.className = "room-card";
        card.innerHTML = `
            <div class="room-card-header">
                <div>
                    <div class="room-number">
                        ${escapeHTML(room.roomNumber)}
                    </div>
                    <div class="room-floor">
                        ${escapeHTML(room.floor || "Floor not specified")}
                    </div>
                </div>
                <span class="room-status ${statusClass}">
                    ${status}
                </span>
            </div>
            <div class="bed-info">
                <span>
                    Occupied:
                    <strong>${occupied}</strong>
                </span>
                <span>
                    Vacant:
                    <strong>${vacant}</strong>
                </span>
            </div>
            <div class="progress">
                <div
                    class="progress-bar"
                    style="width:${percentage}%"
                ></div>
            </div>
            <div class="room-type">
                🛏️ ${escapeHTML(room.roomType)}
                · ${beds} Beds
            </div>
            <div class="room-actions">
                <button
                    class="edit-room"
                    onclick="editRoom('${room.id}')"
                >
                    ✏️ Edit
                </button>
                <button
                    class="view-room"
                    onclick="viewRoom('${room.id}')"
                >
                    👁️ View
                </button>
                <button
                    class="delete-room"
                    onclick="deleteRoom('${room.id}')"
                >
                    🗑️ Delete
                </button>
            </div>
        `;
        roomsGrid.appendChild(card);
    });
    updateStatistics();
}

// ==========================================
// VIEW ROOM STUDENTS
// ==========================================
async function viewRoom(id) {
    const room = rooms.find(
        room => String(room.id) === String(id)
    );
    if (!room) {
        alert("Room not found.");
        return;
    }
    viewRoomTitle.textContent = `Room ${room.roomNumber}`;
    viewRoomSubtitle.textContent =
        `${room.roomType || "Room"} • ${room.beds} Beds`;
    roomStudentsList.innerHTML = `
        <div class="empty-message">
            Loading students...
        </div>
    `;
    viewRoomModal.classList.add("show");
    try {
        const response = await fetch(STUDENTS_API_URL);
        if (!response.ok) {
            throw new Error("Failed to fetch students");
        }
        const result = await response.json();
        if (!result.success) {
            throw new Error(result.message || "Failed to load students");
        }
        const students = result.data || [];
        const roomStudents = students.filter(student =>
            String(student.room || "") === String(room.roomNumber) &&
            String(student.status || "Active").toLowerCase() === "active"
        );
        let html = "";
        for (let i = 1; i <= room.beds; i++) {
            const bedNumber = `B${i}`;
            const student = roomStudents.find(
                student => String(student.bed || "") === bedNumber
            );
            if (student) {
                html += `
                    <div class="room-student-row">
                        <div class="room-student-bed">
                            🛏️ ${bedNumber}
                        </div>
                        <div class="room-student-info">
                            <strong>${escapeHTML(student.name || "Unknown Student")}</strong>
                            <small>
                                Roll No: ${escapeHTML(student.roll_number || "N/A")}
                            </small>
                        </div>
                        <span class="student-allocated">
                            Occupied
                        </span>
                    </div>
                `;
            } else {
                html += `
                    <div class="room-student-row">
                        <div class="room-student-bed">
                            🛏️ ${bedNumber}
                        </div>
                        <div class="room-student-info">
                            <strong>Available</strong>
                            <small>No student allocated</small>
                        </div>
                        <span class="bed-available">
                            Vacant
                        </span>
                    </div>
                `;
            }
        }
        if (room.beds === 0) {
            html = `
                <div class="empty-message">
                    No beds available in this room.
                </div>
            `;
        }
        roomStudentsList.innerHTML = html;
    } catch (error) {
        console.error("View room error:", error);
        roomStudentsList.innerHTML = `
            <div class="empty-message">
                <p>Failed to load students.</p>
                <small>Make sure the backend server is running.</small>
            </div>
        `;
    }
}

// ==========================================
// CLOSE VIEW ROOM MODAL
// ==========================================
function closeViewRoomModal() {
    viewRoomModal.classList.remove("show");
}
document
    .getElementById("closeViewModal")
    .addEventListener("click", closeViewRoomModal);
document
    .getElementById("closeViewBtn")
    .addEventListener("click", closeViewRoomModal);

// ==========================================
// STATISTICS
// ==========================================
function updateStatistics() {
    let totalBeds = 0;
    let occupiedBeds = 0;
    rooms.forEach(room => {
        totalBeds += Number(room.beds) || 0;
        occupiedBeds += Number(room.occupiedBeds) || 0;
    });
    const vacantBeds = Math.max(totalBeds - occupiedBeds, 0);
    document.getElementById("totalRooms").textContent = rooms.length;
    document.getElementById("totalBeds").textContent = totalBeds;
    document.getElementById("occupiedBeds").textContent = occupiedBeds;
    document.getElementById("vacantBeds").textContent = vacantBeds;
}

// ==========================================
// ESCAPE HTML
// ==========================================
function escapeHTML(value) {
    return String(value ?? "")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}

// ==========================================
// OPEN ADD MODAL
// ==========================================
document
    .getElementById("addRoomBtn")
    .addEventListener("click", function() {
        form.reset();
        document.getElementById("roomId").value = "";
        document.getElementById("modalTitle").textContent = "Add Room";
        modal.classList.add("show");
    });

// ==========================================
// CLOSE MODAL
// ==========================================
function closeModal() {
    modal.classList.remove("show");
}
document
    .getElementById("closeModal")
    .addEventListener("click", closeModal);
document
    .getElementById("cancelBtn")
    .addEventListener("click", closeModal);

// ==========================================
// SAVE ROOM
// ADD + UPDATE
// ==========================================
form.addEventListener("submit", async function(event) {
    event.preventDefault();
    const id = document.getElementById("roomId").value;
    const roomNumber = document.getElementById("roomNumber").value.trim();
    const floor = document.getElementById("floor").value.trim();
    const roomType = document.getElementById("roomType").value;
    const beds = Number(document.getElementById("beds").value);
    if (!roomNumber) {
        alert("Please enter room number.");
        return;
    }
    if (beds < 1) {
        alert("Beds must be at least 1.");
        return;
    }
    const duplicate = rooms.some(room =>
        room.roomNumber.toLowerCase() === roomNumber.toLowerCase() &&
        String(room.id) !== String(id)
    );
    if (duplicate) {
        alert("This room number already exists.");
        return;
    }
    let occupiedBeds = 0;
    if (id) {
        const existingRoom = rooms.find(
            room => String(room.id) === String(id)
        );
        if (existingRoom) {
            occupiedBeds = Number(existingRoom.occupiedBeds) || 0;
        }
        if (beds < occupiedBeds) {
            alert("Total beds cannot be less than occupied beds.");
            return;
        }
    }
    const roomData = {
        room_number: roomNumber,
        floor: floor,
        room_type: roomType,
        beds: beds,
        occupied_beds: occupiedBeds
    };
    try {
        let response;
        if (id) {
            response = await fetch(`${API_URL}/${id}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(roomData)
            });
        } else {
            response = await fetch(API_URL, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(roomData)
            });
        }
        const result = await response.json();
        if (!response.ok || !result.success) {
            throw new Error(
                result.message || "Failed to save room"
            );
        }
        alert(
            id
                ? "Room updated successfully!"
                : "Room added successfully!"
        );
        await loadRooms();
        closeModal();
        form.reset();
    } catch (error) {
        console.error("Save room error:", error);
        alert(
            error.message ||
            "Failed to save room."
        );
    }
});

// ==========================================
// EDIT ROOM
// ==========================================
function editRoom(id) {
    const room = rooms.find(
        room => String(room.id) === String(id)
    );
    if (!room) {
        alert("Room not found.");
        return;
    }
    document.getElementById("roomId").value = room.id;
    document.getElementById("roomNumber").value = room.roomNumber;
    document.getElementById("floor").value = room.floor || "";
    document.getElementById("roomType").value = room.roomType;
    document.getElementById("beds").value = room.beds;
    document.getElementById("modalTitle").textContent = "Edit Room";
    modal.classList.add("show");
}

// ==========================================
// DELETE ROOM
// ==========================================
async function deleteRoom(id) {
    const room = rooms.find(
        room => String(room.id) === String(id)
    );
    if (!room) return;
    const occupied = Number(room.occupiedBeds) || 0;
    if (occupied > 0) {
        alert(
            "This room cannot be deleted because it has occupied beds."
        );
        return;
    }
    const confirmDelete = confirm(
        `Delete room ${room.roomNumber}?`
    );
    if (!confirmDelete) return;
    try {
        const response = await fetch(
            `${API_URL}/${id}`,
            {
                method: "DELETE"
            }
        );
        const result = await response.json();
        if (!response.ok || !result.success) {
            throw new Error(
                result.message ||
                "Failed to delete room"
            );
        }
        alert("Room deleted successfully!");
        await loadRooms();
    } catch (error) {
        console.error("Delete room error:", error);
        alert(
            error.message ||
            "Failed to delete room."
        );
    }
}

// ==========================================
// SEARCH
// ==========================================
document
    .getElementById("searchRoom")
    .addEventListener("input", filterRooms);
document
    .getElementById("statusFilter")
    .addEventListener("change", filterRooms);

function filterRooms() {
    const query = document
        .getElementById("searchRoom")
        .value
        .toLowerCase()
        .trim();
    const status = document
        .getElementById("statusFilter")
        .value;
    const filtered = rooms.filter(room => {
        const matchesSearch = String(room.roomNumber)
            .toLowerCase()
            .includes(query);
        const occupied = Number(room.occupiedBeds) || 0;
        const beds = Number(room.beds) || 0;
        const isFull = occupied >= beds;
        const matchesStatus =
            status === "all" ||
            (status === "available" && !isFull) ||
            (status === "full" && isFull);
        return matchesSearch && matchesStatus;
    });
    renderRooms(filtered);
}

// ==========================================
// MOBILE SIDEBAR
// ==========================================
const menuToggle = document.getElementById("menuToggle");
const sidebar = document.getElementById("sidebar");
if (menuToggle && sidebar) {
    menuToggle.addEventListener("click", function() {
        sidebar.classList.toggle("show");
    });
}

// ==========================================
// LOGOUT
// ==========================================
document
    .getElementById("logoutBtn")
    .addEventListener("click", function() {
        localStorage.removeItem("isLoggedIn");
        localStorage.removeItem("userRole");
        localStorage.removeItem("userEmail");
        window.location.href = "login.html";
    });

// ==========================================
// INITIAL LOAD
// ==========================================
loadRooms();