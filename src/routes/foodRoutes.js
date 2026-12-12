const express = require("express");
const router = express.Router();

const {
    getFoods,
    getFoodById,
    getFoodServings
} = require("../controllers/foodController");

router.get("/", getFoods);
router.get("/:id", getFoodById);
router.get("/:id/servings", getFoodServings);

module.exports = router;