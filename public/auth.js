
const API_URL = "http://localhost:3000";

// Display success or error messages
function showAuthMessage(message, isError = true) {
    const messageElement = document.getElementById("authMessage");

    messageElement.textContent = message;
    messageElement.style.color = isError ? "#dc2626" : "#16a34a";
}

// SIGNUP
const signupForm = document.getElementById("signupForm");

if (signupForm) {
    signupForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const fullName = document.getElementById("fullName").value.trim();
        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;
        const confirmPassword = document.getElementById("confirmPassword").value;

        const submitButton = document.getElementById("authSubmitBtn");

        if (password !== confirmPassword) {
            showAuthMessage("Passwords do not match.");
            return;
        }

        submitButton.disabled = true;
        submitButton.textContent = "Creating Account...";

        try {
            const response = await fetch(`${API_URL}/auth/signup`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    fullName,
                    email,
                    password
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Signup failed");
            }

            sessionStorage.setItem("authToken", data.token);
            sessionStorage.setItem("currentUser", JSON.stringify(data.user));

            window.location.href = "index.html";

        } catch (error) {
            showAuthMessage(error.message);
        } finally {
            submitButton.disabled = false;
            submitButton.textContent = "Create Account";
        }
    });
}

// LOGIN
const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;

        const submitButton = document.getElementById("authSubmitBtn");

        submitButton.disabled = true;
        submitButton.textContent = "Logging in...";

        try {
            const response = await fetch(`${API_URL}/auth/login`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    email,
                    password
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Login failed");
            }

            sessionStorage.setItem("authToken", data.token);
            sessionStorage.setItem("currentUser", JSON.stringify(data.user));

            window.location.href = "index.html";

        } catch (error) {
            showAuthMessage(error.message);
        } finally {
            submitButton.disabled = false;
            submitButton.textContent = "Login";
        }
    });
}
