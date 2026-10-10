// ==========================================
// LOGIN CHECK
// ==========================================

if (localStorage.getItem("isLoggedIn") !== "true") {
    window.location.href = "login.html";
}


// ==========================================
// API
// ==========================================

const STUDENT_API = "http://localhost:5000/api/students";
const PAYMENT_API = "http://localhost:5000/api/fees";

let students = [];
let payments = [];


// ==========================================
// ELEMENTS
// ==========================================

const modal =
    document.getElementById("paymentModal");

const form =
    document.getElementById("paymentForm");

const studentSelect =
    document.getElementById("paymentStudent");


// ==========================================
// FORMAT MONEY
// ==========================================

function money(amount) {

    return "₹" +
        Number(amount || 0)
            .toLocaleString("en-IN");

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
// LOAD STUDENTS FROM MYSQL
// ==========================================

async function loadStudents() {

    try {

        const response =
            await fetch(STUDENT_API);

        if (!response.ok) {
            throw new Error("Failed to fetch students");
        }

        const result =
            await response.json();

        if (!result.success) {
            throw new Error(
                result.message ||
                "Failed to load students"
            );
        }


        students =
            result.data.map(student => ({

                id: String(student.id),

                name:
                    student.name || "",

                rollNumber:
                    student.roll_number || "",

                phone:
                    student.phone || "",

                room:
                    student.room || "",

                totalFee:
                    Number(student.total_fee) || 0,

                paidFee:
                    Number(student.paid_fee) || 0,

                status:
                    student.status || "Active"

            }));


        loadStudentOptions();

        renderFees();

    } catch (error) {

        console.error(
            "Load students error:",
            error
        );

        alert(
            "Failed to load students from MySQL."
        );

    }

}


// ==========================================
// LOAD PAYMENTS FROM MYSQL
// ==========================================

async function loadPayments() {

    try {

        const response =
            await fetch(PAYMENT_API);

        if (!response.ok) {
            throw new Error("Failed to fetch payments");
        }

        const result =
            await response.json();

        if (!result.success) {
            throw new Error(
                result.message ||
                "Failed to load payments"
            );
        }


        payments =
            result.data.map(payment => ({

                id:
                    String(payment.id),

                studentId:
                    String(payment.student_id),

                studentName:
                    payment.student_name || "",

                amount:
                    Number(payment.amount) || 0,

                date:
                    payment.payment_date,

                method:
                    payment.method || "",

                reference:
                    payment.reference || ""

            }));


        renderPaymentHistory();

    } catch (error) {

        console.error(
            "Load payments error:",
            error
        );

        alert(
            "Failed to load payment history."
        );

    }

}


// ==========================================
// LOAD STUDENT OPTIONS
// ==========================================

function loadStudentOptions() {

    studentSelect.innerHTML =
        `<option value="">Select Student</option>`;


    students.forEach(student => {

        const option =
            document.createElement("option");

        option.value =
            student.id;

        option.textContent =
            `${student.name} - ${student.rollNumber}`;

        studentSelect.appendChild(option);

    });

}


// ==========================================
// RENDER FEE TABLE
// ==========================================

function renderFees(list = students) {

    const tbody =
        document.getElementById(
            "feesTableBody"
        );

    const empty =
        document.getElementById(
            "emptyMessage"
        );


    tbody.innerHTML = "";


    if (list.length === 0) {

        empty.style.display = "block";

        updateStatistics();

        return;
    }


    empty.style.display = "none";


    list.forEach((student, index) => {

        const total =
            Number(student.totalFee) || 0;

        const paid =
            Number(student.paidFee) || 0;

        const pending =
            Math.max(
                total - paid,
                0
            );


        const status =
            pending <= 0

                ? `<span class="status-badge status-paid">
                    Paid
                   </span>`

                : `<span class="status-badge status-pending">
                    Pending
                   </span>`;


        const row =
            document.createElement("tr");


        row.innerHTML = `

            <td>${index + 1}</td>

            <td>

                <div class="student-name">
                    ${escapeHTML(student.name)}
                </div>

                <div class="student-roll">
                    ${escapeHTML(student.rollNumber)}
                </div>

            </td>

            <td>
                ${escapeHTML(
                    student.room ||
                    "Not Allocated"
                )}
            </td>

            <td>
                ${money(total)}
            </td>

            <td>
                ${money(paid)}
            </td>

            <td>
                ${money(pending)}
            </td>

            <td>
                ${status}
            </td>

            <td>

                ${
                    pending > 0

                    ? `
                    <button
                        class="pay-btn"
                        onclick="openPaymentForStudent('${student.id}')"
                    >
                        + Pay
                    </button>
                    `

                    : `
                    <span
                        style="color:#27ae60;font-size:12px"
                    >
                        ✓ Complete
                    </span>
                    `
                }

            </td>

        `;


        tbody.appendChild(row);

    });


    updateStatistics();

}


// ==========================================
// STATISTICS
// ==========================================

function updateStatistics() {

    let total = 0;

    let collected = 0;


    students.forEach(student => {

        total +=
            Number(student.totalFee) || 0;

        collected +=
            Number(student.paidFee) || 0;

    });


    const pending =
        Math.max(
            total - collected,
            0
        );


    document.getElementById("totalFees")
        .textContent =
            money(total);


    document.getElementById("collectedFees")
        .textContent =
            money(collected);


    document.getElementById("pendingFees")
        .textContent =
            money(pending);


    document.getElementById("studentCount")
        .textContent =
            students.length;

}


// ==========================================
// PAYMENT MODAL
// ==========================================

document
    .getElementById("addPaymentBtn")
    .addEventListener(
        "click",
        function () {

            form.reset();

            setToday();

            loadStudentOptions();

            modal.classList.add("show");

        }
    );


// ==========================================
// OPEN PAYMENT FOR STUDENT
// ==========================================

function openPaymentForStudent(id) {

    form.reset();

    setToday();

    loadStudentOptions();

    studentSelect.value =
        String(id);

    modal.classList.add("show");

}


// ==========================================
// CLOSE MODAL
// ==========================================

function closeModal() {

    modal.classList.remove("show");

}


document
    .getElementById("closeModal")
    .addEventListener(
        "click",
        closeModal
    );


document
    .getElementById("cancelBtn")
    .addEventListener(
        "click",
        closeModal
    );


// ==========================================
// TODAY DATE
// ==========================================

function setToday() {

    const today =
        new Date()
            .toISOString()
            .split("T")[0];


    document.getElementById(
        "paymentDate"
    ).value = today;

}


// ==========================================
// SAVE PAYMENT TO MYSQL
// ==========================================

form.addEventListener(
    "submit",
    async function (event) {

        event.preventDefault();


        const studentId =
            studentSelect.value;


        const amount =
            Number(
                document.getElementById(
                    "paymentAmount"
                ).value
            );


        const date =
            document.getElementById(
                "paymentDate"
            ).value;


        const method =
            document.getElementById(
                "paymentMethod"
            ).value;


        const reference =
            document.getElementById(
                "paymentReference"
            ).value.trim();


        const student =
            students.find(
                student =>
                    String(student.id) ===
                    String(studentId)
            );


        if (!student) {

            alert(
                "Please select a student."
            );

            return;
        }


        const total =
            Number(student.totalFee) || 0;

        const paid =
            Number(student.paidFee) || 0;

        const pending =
            Math.max(
                total - paid,
                0
            );


        if (amount <= 0) {

            alert(
                "Enter a valid payment amount."
            );

            return;
        }


        if (amount > pending) {

            alert(
                `Maximum payable amount is ${money(pending)}.`
            );

            return;
        }


        try {

            const response =
                await fetch(
                    PAYMENT_API,
                    {
                        method: "POST",

                        headers: {
                            "Content-Type":
                                "application/json"
                        },

                        body:
                            JSON.stringify({

                                student_id:
                                    Number(studentId),

                                amount:
                                    amount,

                                payment_date:
                                    date,

                                method:
                                    method,

                                reference:
                                    reference

                            })
                    }
                );


            const result =
                await response.json();


            if (
                !response.ok ||
                !result.success
            ) {

                throw new Error(
                    result.message ||
                    "Failed to save payment"
                );

            }


            alert(
                "Payment recorded successfully."
            );


            closeModal();

            form.reset();


            // Reload fresh data from MySQL

            await loadStudents();

            await loadPayments();


        } catch (error) {

            console.error(
                "Save payment error:",
                error
            );

            alert(
                error.message ||
                "Failed to record payment."
            );

        }

    }
);


// ==========================================
// PAYMENT HISTORY
// ==========================================

function renderPaymentHistory() {

    const tbody =
        document.getElementById(
            "paymentHistoryBody"
        );


    tbody.innerHTML = "";


    const recentPayments =
        [...payments]
            .sort(
                (a, b) =>
                    new Date(b.date) -
                    new Date(a.date)
            )
            .slice(0, 10);


    if (
        recentPayments.length === 0
    ) {

        tbody.innerHTML = `

            <tr>

                <td
                    colspan="5"
                    style="
                        text-align:center;
                        color:#999
                    "
                >
                    No payments recorded yet.
                </td>

            </tr>

        `;

        return;
    }


    recentPayments.forEach(
        payment => {

            const row =
                document.createElement(
                    "tr"
                );


            row.innerHTML = `

                <td>
                    ${formatDate(payment.date)}
                </td>

                <td>
                    ${escapeHTML(
                        payment.studentName
                    )}
                </td>

                <td>
                    <strong>
                        ${money(payment.amount)}
                    </strong>
                </td>

                <td>
                    ${escapeHTML(
                        payment.method
                    )}
                </td>

                <td>
                    ${escapeHTML(
                        payment.reference ||
                        "-"
                    )}
                </td>

            `;


            tbody.appendChild(row);

        }
    );

}


// ==========================================
// DATE FORMAT
// ==========================================

function formatDate(date) {

    if (!date) return "-";


    return new Date(date)
        .toLocaleDateString(
            "en-IN",
            {
                day: "2-digit",
                month: "short",
                year: "numeric"
            }
        );

}


// ==========================================
// SEARCH
// ==========================================

document
    .getElementById("searchStudent")
    .addEventListener(
        "input",
        function () {

            const query =
                this.value
                    .toLowerCase()
                    .trim();


            const filtered =
                students.filter(
                    student =>

                        (
                            student.name ||
                            ""
                        )
                            .toLowerCase()
                            .includes(query)

                        ||

                        (
                            student.rollNumber ||
                            ""
                        )
                            .toLowerCase()
                            .includes(query)

                        ||

                        (
                            student.phone ||
                            ""
                        )
                            .toLowerCase()
                            .includes(query)

                );


            renderFees(filtered);

        }
    );


// ==========================================
// MOBILE SIDEBAR
// ==========================================

const menuToggle =
    document.getElementById(
        "menuToggle"
    );

const sidebar =
    document.getElementById(
        "sidebar"
    );


menuToggle.addEventListener(
    "click",
    function () {

        sidebar.classList.toggle(
            "show"
        );

    }
);


// ==========================================
// LOGOUT
// ==========================================

document
    .getElementById("logoutBtn")
    .addEventListener(
        "click",
        function () {

            localStorage.removeItem(
                "isLoggedIn"
            );

            localStorage.removeItem(
                "userRole"
            );

            localStorage.removeItem(
                "userEmail"
            );

            window.location.href =
                "login.html";

        }
    );


// ==========================================
// INITIAL LOAD
// ==========================================

async function initializeFeesPage() {

    await loadStudents();

    await loadPayments();

}


initializeFeesPage();