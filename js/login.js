const loginForm = document.getElementById("loginForm");
const passwordInput = document.getElementById("password");
const togglePassword = document.getElementById("togglePassword");
const loginMessage = document.getElementById("loginMessage");

togglePassword.addEventListener("click", function() {
    if (passwordInput.type === "password") {
        passwordInput.type = "text";
        togglePassword.textContent = "🙈";
    } else {
        passwordInput.type = "password";
        togglePassword.textContent = "👁";
    }
});

loginForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = passwordInput.value;

    loginMessage.textContent = "Checking...";
    loginMessage.style.color = "blue";

    try {
        const response = await fetch("http://localhost:5000/api/auth/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                email: email,
                password: password
            })
        });

        const result = await response.json();

        if (result.success) {
            loginMessage.textContent = "Login successful!";
            loginMessage.style.color = "green";

            localStorage.setItem("isLoggedIn", "true");
            localStorage.setItem("userRole", result.user.role);
            localStorage.setItem("userEmail", result.user.email);

            setTimeout(function() {
                window.location.href = "dashboard.html";
            }, 500);
        } else {
            loginMessage.textContent = result.message;
            loginMessage.style.color = "red";
        }
    } catch (error) {
        console.error("Login error:", error);
        loginMessage.textContent = "Server se connection nahi ho raha.";
        loginMessage.style.color = "red";
    }
});