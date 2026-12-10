
const API_URL = "http://localhost:3000";

const token = sessionStorage.getItem("authToken");

const profileForm = document.getElementById("profileForm");

function showProfileMessage(message, isError = false) {
    const messageElement = document.getElementById("authMessage");
    messageElement.textContent = message;
    messageElement.style.color = isError ? "#dc2626" : "#16a34a";
}

// LOAD PROFILE
async function loadProfile() {
    try {
        const response = await fetch(`${API_URL}/profile`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        if (response.status === 401) {
            showProfileMessage(
                "Login session rejected. Please log in again.",
                true
            );
            return;
        }

        if (!token) {
            showProfileMessage(
                "No login session found in this browser tab.",
                true
            );
            return;
        }

        if (!response.ok) {
            throw new Error("Unable to load profile");
        }

        const user = await response.json();

        document.getElementById("fullName").value = user.fullName;
        document.getElementById("email").value = user.email;
        document.getElementById("bodyWeightKg").value =
            user.bodyWeightKg ?? "";

    } catch (error) {
        console.error("Profile loading error:", error);
        showProfileMessage(error.message, true);
    }
}

// UPDATE PROFILE
profileForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const fullName = document.getElementById("fullName").value.trim();
    const weightInput = document.getElementById("bodyWeightKg").value;

    const bodyWeightKg = weightInput === ""
        ? null
        : Number(weightInput);

    const button = document.getElementById("authSubmitBtn");

    button.disabled = true;
    button.textContent = "Saving...";

    try {
        const response = await fetch(`${API_URL}/profile`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({
                fullName,
                bodyWeightKg
            })
        });

        const data = await response.json();

        if (response.status === 401) {
            sessionStorage.clear();
            window.location.replace("login.html");
            return;
        }

        if (!response.ok) {
            throw new Error(data.message || "Unable to update profile");
        }

        sessionStorage.setItem(
            "currentUser",
            JSON.stringify(data.user)
        );

        showProfileMessage("Profile updated successfully!");

    } catch (error) {
        console.error("Profile update error:", error);
        showProfileMessage(error.message, true);

    } finally {
        button.disabled = false;
        button.textContent = "Save Changes";
    }
});

loadProfile();
