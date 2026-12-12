
const prisma = require("../../prismaClient");

// CREATE MEAL
const createMeal = async (req, res) => {
    try {
        const { foodServingId, mealType, quantity } = req.body;

        const validMealTypes = [
            "BREAKFAST",
            "MORNING_SNACK",
            "LUNCH",
            "EVENING_SNACK",
            "DINNER"
        ];

        if (
            (typeof foodServingId !== "number" && typeof foodServingId !== "string") ||
            !Number.isInteger(Number(foodServingId)) ||
            Number(foodServingId) <= 0
        ) {
            return res.status(400).json({
                message: "Invalid food serving ID"
            });
        }

        if (
            quantity === undefined ||
            quantity === null ||
            (typeof quantity !== "number" && typeof quantity !== "string") ||
            (typeof quantity === "string" && quantity.trim() === "") ||
            !Number.isFinite(Number(quantity)) ||
            Number(quantity) <= 0
        ) {
            return res.status(400).json({
                message: "Quantity must be greater than zero"
            });
        }

        if (!validMealTypes.includes(mealType)) {
            return res.status(400).json({
                message: "Invalid meal type"
            });
        }

        const serving = await prisma.foodServing.findUnique({
            where: { id: Number(foodServingId) },
            include: { food: true }
        });

        if (!serving) {
            return res.status(404).json({
                message: "Serving not found"
            });
        }

        console.log("POST MEALS VALIDATION REACHED");

        const food = serving.food;
        const selectedQuantity = Number(quantity);

        const hasGrams = serving.gramsPerServing !== null;
        const hasMilliliters = serving.millilitersPerServing !== null;

        if (hasGrams === hasMilliliters) {
            return res.status(400).json({
                message: "Invalid serving measurement configuration"
            });
        }

        let totalWeightGrams = null;
        let totalVolumeMl = null;
        let calories;

        if (hasGrams) {
            if (food.caloriesPer100g === null) {
                return res.status(400).json({
                    message: "Calories per 100g are not configured"
                });
            }

            totalWeightGrams =
                Number(serving.gramsPerServing) * selectedQuantity;

            calories =
                totalWeightGrams * Number(food.caloriesPer100g) / 100;

        } else {
            if (food.caloriesPer100ml === null) {
                return res.status(400).json({
                    message: "Calories per 100ml are not configured"
                });
            }

            totalVolumeMl =
                Number(serving.millilitersPerServing) * selectedQuantity;

            calories =
                totalVolumeMl * Number(food.caloriesPer100ml) / 100;
        }

        const meal = await prisma.mealEntry.create({
            data: {
                userId: req.user.userId,
                foodServingId: Number(foodServingId),
                mealType,
                quantity: selectedQuantity,
                totalWeightGrams,
                totalVolumeMl,
                calories
            }
        });

        res.status(201).json(meal);

    } catch (error) {
        console.error("Meal creation error:", error);

        res.status(500).json({
            message: "Unable to save meal"
        });
    }
};


// GET MEAL HISTORY
const getMeals = async (req, res) => {
    try {
        const { mealType, date } = req.query;

        const validMealTypes = [
            "BREAKFAST",
            "MORNING_SNACK",
            "LUNCH",
            "EVENING_SNACK",
            "DINNER"
        ];

        if (
            mealType !== undefined &&
            (typeof mealType !== "string" || !validMealTypes.includes(mealType))
        ) {
            return res.status(400).json({
                message: "Invalid meal type"
            });
        }

        const where = {
            userId: req.user.userId
        };

        if (mealType) {
            where.mealType = mealType;
        }

        if (date !== undefined) {
            if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
                return res.status(400).json({
                    message: "Date must be in YYYY-MM-DD format"
                });
            }

            const [year, month, day] = date.split("-").map(Number);
            const checkDate = new Date(Date.UTC(year, month - 1, day));

            if (
                checkDate.getUTCFullYear() !== year ||
                checkDate.getUTCMonth() !== month - 1 ||
                checkDate.getUTCDate() !== day
            ) {
                return res.status(400).json({
                    message: "Invalid calendar date"
                });
            }

            const startOfDay = new Date(`${date}T00:00:00+05:30`);
            const endOfDay = new Date(
                startOfDay.getTime() + 24 * 60 * 60 * 1000
            );

            where.createdAt = {
                gte: startOfDay,
                lt: endOfDay
            };
        }

        const meals = await prisma.mealEntry.findMany({
            where,
            include: {
                foodServing: {
                    include: {
                        food: true
                    }
                }
            },
            orderBy: {
                createdAt: "desc"
            }
        });

        res.json(meals);

    } catch (error) {
        console.error("Meal history error:", error);

        res.status(500).json({
            message: "Unable to retrieve meals"
        });
    }
};


// GET DAILY TOTAL CALORIES
const getTotalCalories = async (req, res) => {
    try {
        const { date } = req.query;

        // Get today's date in India (IST)
        const today = new Date().toLocaleDateString("en-CA", {
            timeZone: "Asia/Kolkata"
        });

        const selectedDate = date === undefined ? today : date;

        // Validate date format
        if (typeof selectedDate !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(selectedDate)) {
            return res.status(400).json({
                message: "Date must be in YYYY-MM-DD format"
            });
        }

        const [year, month, day] = selectedDate.split("-").map(Number);
        const checkDate = new Date(Date.UTC(year, month - 1, day));

        if (
            checkDate.getUTCFullYear() !== year ||
            checkDate.getUTCMonth() !== month - 1 ||
            checkDate.getUTCDate() !== day
        ) {
            return res.status(400).json({
                message: "Invalid calendar date"
            });
        }

        // IST day boundaries
        const startOfDay = new Date(
            `${selectedDate}T00:00:00+05:30`
        );

        const endOfDay = new Date(
            startOfDay.getTime() + 24 * 60 * 60 * 1000
        );

        const result = await prisma.mealEntry.aggregate({
            where: {
                userId: req.user.userId,
                createdAt: {
                    gte: startOfDay,
                    lt: endOfDay
                }
            },
            _sum: {
                calories: true
            }
        });

        res.json({
            date: selectedDate,
            totalCalories: result._sum.calories || 0
        });

    } catch (error) {
        console.error("Total calories error:", error);

        res.status(500).json({
            message: "Unable to calculate total calories"
        });
    }
};


 // UPDATE MEAL
const updateMeal = async (req, res) => {
    try {
        const mealId = Number(req.params.id);
        const { foodServingId, mealType, quantity } = req.body;

        const validMealTypes = [
            "BREAKFAST",
            "MORNING_SNACK",
            "LUNCH",
            "EVENING_SNACK",
            "DINNER"
        ];

        if (!Number.isInteger(mealId) || mealId <= 0) {
            return res.status(400).json({
                message: "Invalid meal ID"
            });
        }

        if (
            (typeof foodServingId !== "number" && typeof foodServingId !== "string") ||
            !Number.isInteger(Number(foodServingId)) ||
            Number(foodServingId) <= 0
        ) {
            return res.status(400).json({
                message: "Invalid food serving ID"
            });
        }

        if (
            quantity === undefined ||
            quantity === null ||
            (typeof quantity !== "number" && typeof quantity !== "string") ||
            (typeof quantity === "string" && quantity.trim() === "") ||
            !Number.isFinite(Number(quantity)) ||
            Number(quantity) <= 0
        ) {
            return res.status(400).json({
                message: "Quantity must be greater than zero"
            });
        }

        if (!validMealTypes.includes(mealType)) {
            return res.status(400).json({
                message: "Invalid meal type"
            });
        }

        const serving = await prisma.foodServing.findUnique({
            where: { id: Number(foodServingId) },
            include: { food: true }
        });

        if (!serving) {
            return res.status(404).json({
                message: "Serving not found"
            });
        }

        const food = serving.food;
        const selectedQuantity = Number(quantity);

        console.log("Serving measurement:", {
            gramsPerServing: serving.gramsPerServing,
            millilitersPerServing: serving.millilitersPerServing
        });

        const hasGrams = serving.gramsPerServing !== null;
        const hasMilliliters = serving.millilitersPerServing !== null;

        if (hasGrams === hasMilliliters) {
            return res.status(400).json({
                message: "Invalid serving measurement configuration"
            });
        }

        let totalWeightGrams = null;
        let totalVolumeMl = null;
        let calories;

        if (hasGrams) {
            if (food.caloriesPer100g === null) {
                return res.status(400).json({
                    message: "Calories per 100g are not configured"
                });
            }

            totalWeightGrams =
                Number(serving.gramsPerServing) * selectedQuantity;

            calories =
                totalWeightGrams * Number(food.caloriesPer100g) / 100;

        } else {
            if (food.caloriesPer100ml === null) {
                return res.status(400).json({
                    message: "Calories per 100ml are not configured"
                });
            }

            totalVolumeMl =
                Number(serving.millilitersPerServing) * selectedQuantity;

            calories =
                totalVolumeMl * Number(food.caloriesPer100ml) / 100;
        }

        const updatedMeal = await prisma.mealEntry.update({
            where: {
                id: mealId,
                userId: req.user.userId
            },
            data: {
                foodServingId: Number(foodServingId),
                mealType,
                quantity: selectedQuantity,
                totalWeightGrams,
                totalVolumeMl,
                calories
            }
        });

        res.json(updatedMeal);

    } catch (error) {
        if (error.code === "P2025") {
            return res.status(404).json({
                message: "Meal not found"
            });
        }

        console.error("Meal update error:", error);

        res.status(500).json({
            message: "Unable to update meal"
        });
    }
};

 // DELETE MEAL
const deleteMeal = async (req, res) => {
    try {
        const mealId = Number(req.params.id);

        if (!Number.isInteger(mealId) || mealId <= 0) {
            return res.status(400).json({
                message: "Invalid meal ID"
            });
        }

        await prisma.mealEntry.delete({
            where: {
                id: mealId,
                userId: req.user.userId
            },
        });

        res.json({
            message: "Meal deleted successfully"
        });

    } catch (error) {
        if (error.code === "P2025") {
            return res.status(404).json({
                message: "Meal not found"
            });
        }

        res.status(500).json({
            message: "Internal server error"
        });
    }
};


module.exports = {
    createMeal,
    getMeals,
    getTotalCalories,
    updateMeal,
    deleteMeal
};