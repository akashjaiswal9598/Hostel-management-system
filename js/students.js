// LOGIN CHECK
if (localStorage.getItem("isLoggedIn") !== "true") {
    window.location.href = "login.html";
}

// API
const API_URL = "http://localhost:5000/api/students";
const ROOM_API_URL = "http://localhost:5000/api/rooms";

let students = [];
let rooms = [];

// ELEMENTS
const modal = document.getElementById("studentModal");
const form = document.getElementById("studentForm");
const tableBody = document.getElementById("studentsTableBody");
const emptyMessage = document.getElementById("emptyMessage");
const searchInput = document.getElementById("searchStudent");
const roomSelect = document.getElementById("room");
const bedSelect = document.getElementById("bed");

// LOAD STUDENTS
async function loadStudents() {
    try {
        const response = await fetch(API_URL);
        const result = await response.json();

        if (!result.success) {
            throw new Error(result.message);
        }

        students = result.data.map(student => ({
            id: String(student.id),
            name: student.name || "",
            rollNumber: student.roll_number || "",
            phone: student.phone || "",
            email: student.email || "",
            course: student.course || "",
            year: student.year || "",
            room: student.room || "",
            bed: student.bed || "",
            totalFee: Number(student.total_fee) || 0,
            paidFee: Number(student.paid_fee) || 0,
            status: student.status || "Active"
        }));

        renderStudents();
    } catch (error) {
        console.error("Load students error:", error);
        alert("Failed to load students.");
    }
}

// LOAD ROOMS
async function loadRooms() {
    try {
        const response = await fetch(ROOM_API_URL);
        const result = await response.json();

        if (!result.success) {
            throw new Error(result.message);
        }

        rooms = result.data.map(room => ({
            id: String(room.id),
            roomNumber: String(room.room_number || ""),
            beds: Number(room.beds) || 0,
            occupiedBeds: Number(room.occupied_beds) || 0
        }));

        updateRoomOptions();
    } catch (error) {
        console.error("Load rooms error:", error);
        alert("Failed to load rooms.");
    }
}

// SHOW AVAILABLE ROOMS
function updateRoomOptions(currentRoom = "") {
    roomSelect.innerHTML = '<option value="">Select Room</option>';

    rooms.forEach(room => {
        const availableBeds = getAvailableBeds(room.roomNumber, currentRoom);

        if (availableBeds.length > 0 || room.roomNumber === currentRoom) {
            const option = document.createElement("option");
            option.value = room.roomNumber;
            option.textContent = `${room.roomNumber} (${availableBeds.length} beds available)`;
            roomSelect.appendChild(option);
        }
    });

    if (currentRoom) {
        roomSelect.value = currentRoom;
    }
}

// GET AVAILABLE BEDS
function getAvailableBeds(roomNumber, currentRoom = "", currentBed = "") {
    const room = rooms.find(room => room.roomNumber === String(roomNumber));

    if (!room) {
        return [];
    }

    const bookedBeds = students
        .filter(student => {
            if (student.room !== String(roomNumber)) {
                return false;
            }

            if (currentRoom === String(roomNumber) && student.bed === currentBed) {
                return false;
            }

            return student.status === "Active";
        })
        .map(student => String(student.bed));

    const availableBeds = [];

    for (let i = 1; i <= room.beds; i++) {
        const bedNumber = `B${i}`;

        if (!bookedBeds.includes(bedNumber)) {
            availableBeds.push(bedNumber);
        }
    }

    return availableBeds;
}

// UPDATE BED OPTIONS
function updateBedOptions(currentBed = "") {
    const roomNumber = roomSelect.value;

    bedSelect.innerHTML = '<option value="">Select Bed</option>';
    bedSelect.disabled = true;

    if (!roomNumber) {
        return;
    }

    const availableBeds = getAvailableBeds(roomNumber, roomNumber, currentBed);

    availableBeds.forEach(bed => {
        const option = document.createElement("option");
        option.value = bed;
        option.textContent = bed;
        bedSelect.appendChild(option);
    });

    if (currentBed && availableBeds.includes(currentBed)) {
        bedSelect.value = currentBed;
    }

    if (availableBeds.length > 0) {
        bedSelect.disabled = false;
    }
}

// ROOM CHANGE
roomSelect.addEventListener("change", function() {
    updateBedOptions();
});

// RENDER STUDENTS
function renderStudents(list = students) {
    tableBody.innerHTML = "";

    if (list.length === 0) {
        emptyMessage.style.display = "block";
        return;
    }

    emptyMessage.style.display = "none";

    list.forEach((student, index) => {
        const totalFee = Number(student.totalFee) || 0;
        const paidFee = Number(student.paidFee) || 0;
        const pending = totalFee - paidFee;

        const feeStatus = pending <= 0
            ? `<span class="status-badge status-paid">Paid</span>`
            : `<span class="status-badge status-pending">₹${pending.toLocaleString("en-IN")} Pending</span>`;

        const firstLetter = (student.name || "S").charAt(0).toUpperCase();

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${index + 1}</td>
            <td>
                <div class="student-info">
                    <div class="student-avatar">${firstLetter}</div>
                    <div>
                        <div class="student-name">${escapeHTML(student.name)}</div>
                        <div class="student-email">${escapeHTML(student.email)}</div>
                    </div>
                </div>
            </td>
            <td>${escapeHTML(student.rollNumber)}</td>
            <td>${escapeHTML(student.phone)}</td>
            <td>${escapeHTML(student.course)}<br><small>${escapeHTML(student.year)}</small></td>
            <td>
                ${escapeHTML(student.room || "Not Allocated")}
                ${student.bed ? `<br><small>Bed: ${escapeHTML(student.bed)}</small>` : ""}
            </td>
            <td>${feeStatus}</td>
            <td>
                <div class="action-buttons">
                    <button class="action-btn-small edit-btn" onclick="editStudent('${student.id}')">✏️</button>
                    <button class="action-btn-small delete-btn" onclick="deleteStudent('${student.id}')">🗑️</button>
                </div>
            </td>
        `;

        tableBody.appendChild(row);
    });
}

// ESCAPE HTML
function escapeHTML(value) {
    return String(value ?? "")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}

// OPEN ADD MODAL
document.getElementById("addStudentBtn").addEventListener("click", async function() {
    form.reset();
    document.getElementById("studentId").value = "";
    document.getElementById("modalTitle").textContent = "Add Student";

    await loadRooms();

    roomSelect.value = "";
    bedSelect.innerHTML = '<option value="">Select Bed</option>';
    bedSelect.disabled = true;

    modal.classList.add("show");
});

// CLOSE MODAL
function closeModal() {
    modal.classList.remove("show");
}

document.getElementById("closeModal").addEventListener("click", closeModal);
document.getElementById("cancelBtn").addEventListener("click", closeModal);

// SAVE STUDENT
form.addEventListener("submit", async function(event) {
    event.preventDefault();

    const id = document.getElementById("studentId").value;

    const studentData = {
        name: document.getElementById("studentName").value.trim(),
        roll_number: document.getElementById("rollNumber").value.trim(),
        phone: document.getElementById("phone").value.trim(),
        email: document.getElementById("studentEmail").value.trim(),
        course: document.getElementById("course").value.trim(),
        year: Number(document.getElementById("year").value) || null,
        room: roomSelect.value,
        bed: bedSelect.value,
        total_fee: Number(document.getElementById("totalFee").value) || 0,
        paid_fee: Number(document.getElementById("paidFee").value) || 0,
        status: "Active"
    };

    if (!studentData.name) {
        alert("Please enter student name.");
        return;
    }

    if (!studentData.roll_number) {
        alert("Please enter roll number.");
        return;
    }

    if (!studentData.room) {
        alert("Please select a room.");
        return;
    }

    if (!studentData.bed) {
        alert("Please select a bed.");
        return;
    }

    if (studentData.paid_fee > studentData.total_fee) {
        alert("Paid fee cannot be greater than total fee.");
        return;
    }

    try {
        let response;

        if (id) {
            response = await fetch(`${API_URL}/${id}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(studentData)
            });
        } else {
            response = await fetch(API_URL, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(studentData)
            });
        }

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(result.message || "Operation failed");
        }

        alert(id ? "Student updated successfully!" : "Student added successfully!");

        closeModal();
        form.reset();
        document.getElementById("studentId").value = "";

        await loadStudents();
        await loadRooms();
    } catch (error) {
        console.error("Save student error:", error);
        alert(error.message);
    }
});

// EDIT STUDENT
async function editStudent(id) {
    const student = students.find(student => String(student.id) === String(id));

    if (!student) {
        return;
    }

    await loadRooms();

    document.getElementById("studentId").value = student.id;
    document.getElementById("studentName").value = student.name;
    document.getElementById("rollNumber").value = student.rollNumber;
    document.getElementById("phone").value = student.phone;
    document.getElementById("studentEmail").value = student.email;
    document.getElementById("course").value = student.course;
    document.getElementById("year").value = student.year || "";
    document.getElementById("totalFee").value = student.totalFee;
    document.getElementById("paidFee").value = student.paidFee;

    document.getElementById("modalTitle").textContent = "Edit Student";

    updateRoomOptions(student.room);
    updateBedOptions(student.bed);

    modal.classList.add("show");
}

// DELETE STUDENT
async function deleteStudent(id) {
    const student = students.find(student => String(student.id) === String(id));

    if (!student) {
        return;
    }

    const confirmDelete = confirm(`Delete student "${student.name}"?`);

    if (!confirmDelete) {
        return;
    }

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: "DELETE"
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(result.message || "Failed to delete student");
        }

        alert("Student deleted successfully!");

        await loadStudents();
        await loadRooms();
    } catch (error) {
        console.error("Delete student error:", error);
        alert(error.message);
    }
}

// SEARCH
searchInput.addEventListener("input", function() {
    const query = this.value.toLowerCase().trim();

    const filtered = students.filter(student =>
        (student.name || "").toLowerCase().includes(query) ||
        (student.rollNumber || "").toLowerCase().includes(query) ||
        (student.phone || "").toLowerCase().includes(query)
    );

    renderStudents(filtered);
});

// MOBILE SIDEBAR
const menuToggle = document.getElementById("menuToggle");
const sidebar = document.getElementById("sidebar");

if (menuToggle && sidebar) {
    menuToggle.addEventListener("click", function() {
        sidebar.classList.toggle("show");
    });
}

// LOGOUT
document.getElementById("logoutBtn").addEventListener("click", function() {
    localStorage.removeItem("isLoggedIn");
    localStorage.removeItem("userRole");
    localStorage.removeItem("userEmail");
    window.location.href = "login.html";
});

// INITIAL LOAD
loadStudents();
loadRooms();