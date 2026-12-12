const prisma = require("../../prismaClient");

// GET ALL FOODS
const getFoods = async (req, res) => {
    try {
        const food = await prisma.food.findMany();
        res.json(food);
    } catch (error) {
        res.status(500).json({
            message: "Internal server error"
        });
    }
};

// GET FOOD BY ID
const getFoodById = async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                message: "Invalid food ID"
            });
        }

        const food = await prisma.food.findUnique({
            where: { id: id }
        });

        if (!food) {
            return res.status(404).json({
                message: "Food not found"
            });
        }

        res.json(food);
    } catch (error) {
        res.status(500).json({
            message: "Internal server error"
        });
    }
};

// GET FOOD SERVINGS
const getFoodServings = async (req, res) => {
    try {
        const foodId = Number(req.params.id);

        if (!Number.isInteger(foodId) || foodId <= 0) {
            return res.status(400).json({
                message: "Invalid food ID"
            });
        }

        const food = await prisma.food.findUnique({
            where: { id: foodId }
        });

        if (!food) {
            return res.status(404).json({
                message: "Food not found"
            });
        }

        const servings = await prisma.foodServing.findMany({
            where: { foodId }
        });

        res.json(servings);
    } catch (error) {
        res.status(500).json({
            message: "Internal server error"
        });
    }
};

module.exports = {
    getFoods,
    getFoodById,
    getFoodServings
};