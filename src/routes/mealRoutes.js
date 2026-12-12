
const express = require("express");
const router = express.Router();

const {
    createMeal,
    getMeals,
    getTotalCalories,
    updateMeal,
    deleteMeal
} = require("../controllers/mealController");

// CREATE MEAL
router.post("/", createMeal);

// GET MEALS
router.get("/", getMeals);

// GET DAILY TOTAL CALORIES
router.get("/total-calories", getTotalCalories);

// UPDATE MEAL
router.put("/:id", updateMeal);

// DELETE MEAL
router.delete("/:id", deleteMeal);

module.exports = router;
