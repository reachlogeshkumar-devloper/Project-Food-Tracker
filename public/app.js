
const API_URL = "http://localhost:3000";
// Check whether the user is logged in
if (!sessionStorage.getItem("authToken")) {
    window.location.replace("login.html");
}

// Send authenticated requests
async function authenticatedFetch(url, options = {}) {
    const token = sessionStorage.getItem("authToken");

    if (!token) {
        window.location.replace("login.html");
        throw new Error("Authentication required");
    }

    const headers = {
        ...(options.headers || {}),
        Authorization: `Bearer ${token}`
    };

    const response = await fetch(url, {
        ...options,
        headers
    });

    if (response.status === 401) {
        sessionStorage.removeItem("authToken");
        sessionStorage.removeItem("currentUser");
        window.location.replace("login.html");
    }

    return response;
}

let selectedMeal = "";
let foods = [];

let selectedFood = null;
let selectedServings = [];
let pendingFoods = [];
let editingMealId = null;
function calculateServingNutrition(food, serving, quantity) {
    if (
        serving.gramsPerServing != null &&
        food.caloriesPer100g != null
    ) {
        const totalWeightGrams =
            Number(serving.gramsPerServing) * quantity;

        return {
            totalWeightGrams,
            totalVolumeMl: null,
            calories:
                (totalWeightGrams * Number(food.caloriesPer100g)) / 100
        };
    }

    if (
        serving.millilitersPerServing != null &&
        food.caloriesPer100ml != null
    ) {
        const totalVolumeMl =
            Number(serving.millilitersPerServing) * quantity;

        return {
            totalWeightGrams: null,
            totalVolumeMl,
            calories:
                (totalVolumeMl * Number(food.caloriesPer100ml)) / 100
        };
    }

    throw new Error("Matching food calorie and serving information is missing.");
}
async function addFoodToPendingList() {

    if (editingMealId !== null) {
        await updateExistingMeal();
        return;
    }

    const servingId = Number(document.getElementById("servingSelect").value);
    const quantity = Number(document.getElementById("foodQuantity").value);

    const serving = selectedServings.find(item => item.id === servingId);



    if (!selectedFood || !serving || !Number.isFinite(quantity) || quantity <= 0) {
        alert("Please select a valid food, serving size, and quantity.");
        return;
    }

    const nutrition = calculateServingNutrition(
        selectedFood,
        serving,
        quantity
    );

    pendingFoods.push({
        foodServingId: serving.id,
        foodName: selectedFood.name,
        servingLabel: serving.label,
        quantity: quantity,
        ...nutrition,
        mealType: selectedMeal
    });

    displayPendingFoods();

    document.getElementById("doneMealBtn").hidden = false;

    showCustomConfirm(
        "Food Added Successfully",
        `${selectedFood.name} has been added to your meal.`
    );
}

async function saveMeal() {
    const foodsToSave = pendingFoods.filter(
        food => food.mealType === selectedMeal
    );

    if (foodsToSave.length === 0) {
        alert("Please add at least one food.");
        return;
    }

    const doneButton = document.getElementById("doneMealBtn");
    doneButton.disabled = true;
    doneButton.textContent = "Saving...";

    try {
        for (const food of foodsToSave) {
            const response = await authenticatedFetch(`${API_URL}/meals`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    foodServingId: food.foodServingId,
                    quantity: food.quantity,
                    mealType: food.mealType
                })
            });

            if (!response.ok) {
                throw new Error("Unable to save a food entry");
            }
        }

        // Remove only the foods saved for this meal
        pendingFoods = pendingFoods.filter(food => food.mealType !== selectedMeal);

        await loadTodayMeals();
        await loadTotalCalories();
        doneButton.hidden = true;
        showCustomConfirm(
            "Meal Saved Successfully",
            "Your meal has been saved and today's calorie total has been updated."
        );

    } catch (error) {
        console.error("Save meal error:", error);
        alert("Unable to save the complete meal. Please check your meal entries.");
    } finally {
        doneButton.disabled = false;
        doneButton.textContent = "Done";
    }
}


function displayPendingFoods() {
    const mealHistory = document.getElementById("mealHistory");

    const mealTypes = [
        { value: "BREAKFAST", label: "Breakfast", icon: "🌅" },
        { value: "MORNING_SNACK", label: "Morning Snacks", icon: "☕" },
        { value: "LUNCH", label: "Lunch", icon: "🍽️" },
        { value: "EVENING_SNACK", label: "Evening Snacks", icon: "🥪" },
        { value: "DINNER", label: "Dinner", icon: "🌙" }
    ];

    const mealsWithFood = mealTypes
        .map(meal => {
            const foodsForMeal = pendingFoods.filter(
                food => food.mealType === meal.value
            );

            return { ...meal, foods: foodsForMeal };
        })
        .filter(meal => meal.foods.length > 0);

    if (mealsWithFood.length === 0) {
        mealHistory.innerHTML =
            '<p class="empty-meals">Your meals will appear here after you add food.</p>';
        return;
    }

    mealHistory.innerHTML = mealsWithFood.map(meal => {
        const mealTotal = meal.foods.reduce(
            (total, food) => total + Number(food.calories), 0
        );

        return `
            <div class="meal-history-card">
                <div class="meal-history-header">
                    <h3>${meal.icon} ${meal.label}</h3>
                    <strong>${mealTotal.toFixed(1)} kcal</strong>
                </div>

                <div class="meal-food-list">
                    ${meal.foods.map(food => `
                        <div class="meal-food-item">
                            <div>
                                <h4>${food.foodName}</h4>
                                <p>${food.quantity} × ${food.servingLabel}</p>
                            </div>
                            <span>${Number(food.calories).toFixed(1)} kcal</span>
                        </div>
                    `).join("")}
                </div>
            </div>
        `;
    }).join("");
}

// Open meal selection
document.getElementById("trackFoodBtn").addEventListener("click", () => {
    document.getElementById("mealSelectionSection").hidden = false;
});

// Select a meal
const mealButtons = document.querySelectorAll(".meal-btn");

mealButtons.forEach((button) => {
    button.addEventListener("click", async () => {

        mealButtons.forEach((btn) => {
            btn.classList.remove("active");
        });

        button.classList.add("active");

        selectedMeal = button.dataset.meal;

        const searchSection = document.getElementById("foodSearchSection");

        searchSection.hidden = false;

        document.getElementById("foodSearch").value = "";

        await loadFoods();
    });
});

// Get foods from backend
async function loadFoods() {
    try {
        const response = await fetch(`${API_URL}/foods`);

        if (!response.ok) {
            throw new Error("Unable to load foods");
        }

        const allFoods = await response.json();

        // Hide temporary test foods
        foods = allFoods.filter(food =>
            !["test tea", "test oats"].includes(
                food.name.toLowerCase().trim()
            )
        );

        // Display initial food suggestions
        displayFoods(foods.slice(0, 5));

    } catch (error) {
        console.error("Food loading error:", error);

        document.getElementById("foodList").textContent =
            "Unable to load foods. Please try again.";
    }
}
// Display food records
function displayFoods(foodItems) {
    const foodList = document.getElementById("foodList");

    foodList.innerHTML = "";
    foodList.classList.remove("hidden");

    if (foodItems.length > 0) {
        const heading = document.createElement("div");
        heading.className = "suggestion-heading";
        heading.textContent = "Suggested Foods";
        foodList.appendChild(heading);
    }

    foodItems.forEach((food) => {
        const foodCard = document.createElement("div");

        foodCard.className = "food-card";

        const name = document.createElement("h3");
        name.textContent = food.name;

        const calories = document.createElement("p");

        if (food.caloriesPer100g != null) {
            calories.textContent =
                `${Number(food.caloriesPer100g).toFixed(1)} kcal per 100 g`;

        } else if (food.caloriesPer100ml != null) {
            calories.textContent =
                `${Number(food.caloriesPer100ml).toFixed(1)} kcal per 100 ml`;

        } else {
            calories.textContent = "Calorie information unavailable";
        }

        foodCard.appendChild(name);
        foodCard.appendChild(calories);

        foodList.appendChild(foodCard);
        foodCard.addEventListener("click", () => {
            selectFood(food.id);
        });
    });

    if (foodItems.length === 0) {
        foodList.classList.add("hidden");
    }
}

// Search foods
const foodSearch = document.getElementById("foodSearch");

foodSearch.addEventListener("focus", () => {
    const suggestions = foods.slice(0, 5);
    displayFoods(suggestions);

    document.getElementById("foodList").classList.add("show-suggestions");
});

// Reopen suggestions whenever search bar is clicked
foodSearch.addEventListener("click", () => {
    const searchText = foodSearch.value.toLowerCase().trim();

    const results = searchText
        ? foods.filter(food =>
            food.name.toLowerCase().includes(searchText)
        )
        : foods.slice(0, 5);

    displayFoods(results);

    document.getElementById("foodList")
        .classList.add("show-suggestions");
});

foodSearch.addEventListener("input", (event) => {
    const searchText = event.target.value.toLowerCase().trim();

    if (searchText === "") {
        displayFoods(foods.slice(0, 5));
        return;
    }

    const filteredFoods = foods.filter((food) =>
        food.name.toLowerCase().includes(searchText)
    );

    displayFoods(filteredFoods);
});

document.addEventListener("click", (event) => {
    const searchWrapper = document.querySelector(".food-search-wrapper");
    const foodList = document.getElementById("foodList");

    if (!searchWrapper.contains(event.target)) {
        foodList.classList.remove("show-suggestions");
    }
});



async function selectFood(foodId) {
    try {
        const response = await fetch(
            `${API_URL}/foods/${foodId}/servings`
        );

        if (!response.ok) {
            throw new Error("Unable to load serving sizes");
        }

        selectedFood = foods.find(food => food.id === foodId);

        const allServings = await response.json();

        if (!selectedFood) {
            throw new Error("Food not found");
        }

        const foodName = selectedFood.name.toLowerCase();

        // Foods measured by individual pieces
        const pieceBasedFoods = [
            "idli",
            "plain dosa",
            "masala dosa",
            "uttapam",
            "medu vada",
            "appam",
            "chapati",
            "plain paratha",
            "aloo paratha",
            "poori"
        ];

        // Liquid-style foods stored with calories per 100g
        const liquidStyleFoods = ["sambar", "rasam"];

        // Select appropriate serving options
        if (liquidStyleFoods.includes(foodName)) {

            selectedServings = allServings.filter(serving =>
                ["MILLILITER", "CUP", "BOWL"].includes(serving.unit)
            );

        } else if (selectedFood.caloriesPer100g != null) {

            if (pieceBasedFoods.includes(foodName)) {
                selectedServings = allServings.filter(serving =>
                    ["GRAM", "PIECE"].includes(serving.unit)
                );
            } else {
                selectedServings = allServings.filter(serving =>
                    ["GRAM", "BOWL", "CUP"].includes(serving.unit)
                );
            }

        } else {
            selectedServings = allServings;
        }

        if (selectedServings.length === 0) {
            throw new Error("Food or serving options not found");
        }

        // Display selected food
        document.getElementById("selectedFoodName").textContent =
            selectedFood.name;

        const servingSelect = document.getElementById("servingSelect");
        servingSelect.innerHTML = "";

        // Populate serving dropdown
        selectedServings.forEach(serving => {
            const option = document.createElement("option");

            option.value = serving.id;

            let servingLabel = serving.label;

            const hasMeasurement =
                /\d+(?:\.\d+)?\s*(g|ml)\b/i.test(servingLabel);

            if (!hasMeasurement) {
                if (serving.gramsPerServing != null) {
                    servingLabel +=
                        ` (${Number(serving.gramsPerServing)} g)`;
                } else if (serving.millilitersPerServing != null) {
                    servingLabel +=
                        ` (${Number(serving.millilitersPerServing)} ml)`;
                }
            }

            option.textContent = servingLabel;
            servingSelect.appendChild(option);
        });

        // Set default serving and quantity
        servingSelect.value = selectedServings[0].id;
        document.getElementById("foodQuantity").value = 1;

        // Show selection panel
        document.getElementById("servingSelection").hidden = false;

        // Calculate estimated calories
        updateEstimatedCalories();

        document.getElementById("servingSelection").scrollIntoView({
            behavior: "smooth",
            block: "center"
        });

    } catch (error) {
        console.error("Food selection error:", error);
        alert("Unable to load serving sizes. Please try again.");
    }
}

function updateEstimatedCalories() {
    const servingId = Number(
        document.getElementById("servingSelect").value
    );

    const quantity = Number(
        document.getElementById("foodQuantity").value
    );

    const serving = selectedServings.find(
        item => item.id === servingId
    );

    const caloriesElement =
        document.getElementById("estimatedCalories");

    if (
        !serving ||
        !selectedFood ||
        !Number.isFinite(quantity) ||
        quantity <= 0
    ) {
        caloriesElement.textContent = "Estimated Calories: 0 kcal";
        return;
    }

    try {
        const nutrition = calculateServingNutrition(
            selectedFood,
            serving,
            quantity
        );

        caloriesElement.textContent =
            `Estimated Calories: ${nutrition.calories.toFixed(1)} kcal`;

    } catch (error) {
        console.error("Calorie calculation error:", error);
        caloriesElement.textContent =
            "Estimated Calories: Unable to calculate";
    }
}
document.getElementById("servingSelect").addEventListener("change", updateEstimatedCalories);

document.getElementById("foodQuantity").addEventListener("input", updateEstimatedCalories);

// Load today's total calories
async function loadTotalCalories() {
    try {
        const response = await authenticatedFetch(`${API_URL}/meals/total-calories`);

        if (!response.ok) {
            throw new Error("Unable to load total calories");
        }

        const data = await response.json();

        document.getElementById("totalCalories").textContent =
            `${Number(data.totalCalories).toFixed(1)} kcal`;

    } catch (error) {
        console.error("Total calories error:", error);
    }
}

async function loadTodayMeals() {
    try {
        const response = await authenticatedFetch(`${API_URL}/meals`);

        if (!response.ok) {
            throw new Error("Unable to load meal history");
        }

        const meals = await response.json();

        // Filter records to today's date in Indian Standard Time
        const today = new Intl.DateTimeFormat("en-CA", {
            timeZone: "Asia/Kolkata",
            year: "numeric",
            month: "2-digit",
            day: "2-digit"
        }).format(new Date());

        const todayMeals = meals.filter(meal => {
            const mealDate = new Intl.DateTimeFormat("en-CA", {
                timeZone: "Asia/Kolkata",
                year: "numeric",
                month: "2-digit",
                day: "2-digit"
            }).format(new Date(meal.createdAt));

            return mealDate === today;
        });

        displaySavedMeals(todayMeals);

    } catch (error) {
        console.error("Meal history error:", error);
    }
}

function displaySavedMeals(meals) {
    const mealHistory = document.getElementById("mealHistory");

    const mealTypes = [
        { value: "BREAKFAST", label: "Breakfast", icon: "🌅" },
        { value: "MORNING_SNACK", label: "Morning Snacks", icon: "☕" },
        { value: "LUNCH", label: "Lunch", icon: "🍽️" },
        { value: "EVENING_SNACK", label: "Evening Snacks", icon: "🥪" },
        { value: "DINNER", label: "Dinner", icon: "🌙" }
    ];

    const mealsWithFood = mealTypes
        .map(meal => ({
            ...meal,
            foods: meals.filter(item => item.mealType === meal.value)
        }))
        .filter(meal => meal.foods.length > 0);

    if (mealsWithFood.length === 0) {
        mealHistory.innerHTML =
            '<p class="empty-meals">Your meals will appear here after you add food.</p>';
        return;
    }

    mealHistory.innerHTML = mealsWithFood.map(meal => {
        const mealTotal = meal.foods.reduce(
            (total, food) => total + Number(food.calories),
            0
        );

        return `
            <div class="meal-history-card">
                <div class="meal-history-header">
                    <h3>${meal.icon} ${meal.label}</h3>
                    <strong>${mealTotal.toFixed(1)} kcal</strong>
                </div>

                <div class="meal-food-list">
                    ${meal.foods.map(food => `
                        <div class="meal-food-item">
                            <div>
                                <h4>${food.foodServing.food.name}</h4>
                                <p>
                                    ${Number(food.quantity)} ×
                                    ${food.foodServing.label}
                                </p>
                            </div>
                            <div class="meal-food-actions">
    <span>${Number(food.calories).toFixed(1)} kcal</span>

    <button class="edit-meal-btn" data-id="${food.id}">
        Edit
    </button>

    <button class="delete-meal-btn" data-id="${food.id}">
        Delete
    </button>
</div>
                        </div>
                    `).join("")}
                </div>
            </div>
        `;
    }).join("");
}

async function editMeal(mealId) {
    try {
        const response = await authenticatedFetch(`${API_URL}/meals`);

        if (!response.ok) {
            throw new Error("Unable to load meal details");
        }

        const meals = await response.json();
        const meal = meals.find(item => item.id === mealId);

        if (!meal) {
            throw new Error("Meal entry not found");
        }

        editingMealId = meal.id;
        selectedMeal = meal.mealType;

        document.getElementById("mealSelectionSection").hidden = false;
        document.getElementById("foodSearchSection").hidden = false;

        mealButtons.forEach(button => {
            button.classList.toggle(
                "active",
                button.dataset.meal === selectedMeal
            );
        });

        await loadFoods();

        const foodId = meal.foodServing.food.id;

        await selectFood(foodId);

        document.getElementById("foodSearch").value =
            meal.foodServing.food.name;

        document.getElementById("servingSelect").value =
            String(meal.foodServingId);

        document.getElementById("foodQuantity").value =
            Number(meal.quantity);

        document.getElementById("addFoodBtn").textContent =
            "Update Food";

        document.getElementById("doneMealBtn").hidden = true;

        updateEstimatedCalories();

    } catch (error) {
        console.error("Edit meal error:", error);
        alert("Unable to load this food entry for editing.");
    }
}

async function updateExistingMeal() {
    const servingId = Number(
        document.getElementById("servingSelect").value
    );

    const quantity = Number(
        document.getElementById("foodQuantity").value
    );

    const serving = selectedServings.find(
        item => item.id === servingId
    );

    if (!serving || !Number.isFinite(quantity) || quantity <= 0) {
        alert("Please select a valid serving and quantity.");
        return;
    }

    try {
        const response = await authenticatedFetch(
            `${API_URL}/meals/${editingMealId}`,
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    foodServingId: servingId,
                    quantity: quantity,
                    mealType: selectedMeal
                })
            }
        );

        if (!response.ok) {
            throw new Error("Unable to update meal");
        }

        editingMealId = null;

        document.getElementById("addFoodBtn").textContent =
            "+ Add Food";

        document.getElementById("servingSelection").hidden = true;

        await loadTodayMeals();
        await loadTotalCalories();

        showCustomConfirm(
            "Meal Updated Successfully",
            "Your food entry and today's calorie total have been updated."
        );

    } catch (error) {
        console.error("Update meal error:", error);
        alert("Unable to update this food entry. Please try again.");
    }
}


async function deleteMeal(mealId) {
    const confirmed = await showCustomConfirm(
        "Delete Food Entry",
        "Are you sure you want to delete this food entry? This action cannot be undone."
    );

    if (!confirmed) return;

    try {
        const response = await authenticatedFetch(`${API_URL}/meals/${mealId}`, {
            method: "DELETE"
        });

        if (!response.ok) {
            throw new Error("Unable to delete meal");
        }

        await loadTodayMeals();
        await loadTotalCalories();

        showCustomConfirm(
            "Deleted Successfully",
            "Your food entry has been removed and today's calorie total has been updated."
        );

    } catch (error) {
        console.error("Delete meal error:", error);
        alert("Unable to delete this food entry. Please try again.");
    }
}

document.getElementById("mealHistory").addEventListener("click", (event) => {
    const editButton = event.target.closest(".edit-meal-btn");
    const deleteButton = event.target.closest(".delete-meal-btn");

    if (editButton) {
        const mealId = Number(editButton.dataset.id);
        editMeal(mealId);
        return;
    }

    if (deleteButton) {
        const mealId = Number(deleteButton.dataset.id);
        deleteMeal(mealId);
    }
});
// Load calories when the dashboard opens
loadTotalCalories();
loadTodayMeals();



document.getElementById("addFoodBtn").addEventListener("click", addFoodToPendingList);

document.getElementById("doneMealBtn").addEventListener("click", saveMeal);


function showCustomConfirm(title, message) {
    return new Promise((resolve) => {
        const modal = document.getElementById("customModal");
        const titleElement = document.getElementById("modalTitle");
        const messageElement = document.getElementById("modalMessage");
        const cancelButton = document.getElementById("modalCancelBtn");
        const confirmButton = document.getElementById("modalConfirmBtn");

        titleElement.textContent = title;
        const modalIcon = document.querySelector(".modal-icon");

        if (modalIcon) {
            if (title.includes("Delete Food Entry")) {
                modalIcon.textContent = "🗑";
            } else if (title.includes("Confirm Logout")) {
                modalIcon.textContent = "?";
            } else {
                modalIcon.textContent = "✓";
            }
        }
        messageElement.textContent = message;
        confirmButton.textContent = title.includes("Delete Food Entry") ? "Delete" : "OK";

        modal.hidden = false;

        function closeModal(result) {
            modal.hidden = true;
            cancelButton.removeEventListener("click", cancelHandler);
            confirmButton.removeEventListener("click", confirmHandler);
            resolve(result);
        }

        function cancelHandler() {
            closeModal(false);
        }

        function confirmHandler() {
            closeModal(true);
        }

        cancelButton.addEventListener("click", cancelHandler);
        confirmButton.addEventListener("click", confirmHandler);
    });
}


// USER LOGOUT


document.getElementById("logoutBtn").addEventListener("click", async () => {

    const confirmed = await showCustomConfirm(
        "Confirm Logout",
        "Are you sure you want to log out of FoodTracker?"
    );

    if (!confirmed) return;

    sessionStorage.removeItem("authToken");
    sessionStorage.removeItem("currentUser");

    window.location.replace("login.html");
});


