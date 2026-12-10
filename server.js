require("dotenv").config();
if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is not configured");
}
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const app = express();
app.use(express.static("public"));
const prisma = require("./prismaClient");
app.use(express.json());
app.use((req, res, next) => {
    if (
        ["POST", "PUT", "PATCH"].includes(req.method) &&
        (req.body === null ||
            typeof req.body !== "object" ||
            Array.isArray(req.body))
    ) {
        return res.status(400).json({
            message: "Request body must be a JSON object"
        });
    }

    next();
});

// JWT AUTHENTICATION MIDDLEWARE
function authenticateToken(req, res, next) {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
            message: "Authentication token required"
        });
    }

    const token = authHeader.split(" ")[1];

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        if (!Number.isInteger(decoded.userId)) {
            return res.status(401).json({
                message: "Invalid authentication token"
            });
        }

        req.user = {
            userId: decoded.userId
        };

        next();

    } catch (error) {
        return res.status(401).json({
            message: "Invalid or expired token"
        });
    }
}

// USER SIGNUP API
app.post("/auth/signup", async (req, res) => {
    try {
        const { fullName, email, password } = req.body;

        if (!fullName || !email || !password) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        if (
            typeof fullName !== "string" ||
            typeof email !== "string" ||
            typeof password !== "string"
        ) {
            return res.status(400).json({
                message: "Invalid input"
            });
        }

        if (!fullName.trim() || fullName.trim().length > 100) {
    return res.status(400).json({
        message: "Enter a valid full name (maximum 100 characters)"
    });
}

        if (password.length < 8) {
            return res.status(400).json({
                message: "Password must contain at least 8 characters"
            });
        }

        if (Buffer.byteLength(password, "utf8") > 72) {
    return res.status(400).json({
        message: "Password must not exceed 72 bytes"
    });
}

        const normalizedEmail = email.trim().toLowerCase();

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
            return res.status(400).json({
                message: "Enter a valid email address"
            });
        }

        const existingUser = await prisma.user.findUnique({
            where: {
                email: normalizedEmail
            }
        });

        if (existingUser) {
            return res.status(409).json({
                message: "Email already registered"
            });
        }

        if (!process.env.JWT_SECRET) {
            throw new Error("JWT_SECRET is not configured");
        }

        const passwordHash = await bcrypt.hash(password, 12);

        const user = await prisma.user.create({
            data: {
                fullName: fullName.trim(),
                email: normalizedEmail,
                passwordHash
            }
        });

        const token = jwt.sign(
            { userId: user.id },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN || "1d" }
        );

        res.status(201).json({
            message: "Account created successfully",
            user: {
                id: user.id,
                fullName: user.fullName,
                email: user.email
            },
            token
        });

    } catch (error) {
        console.error("Signup error:", error);

        if (error.code === "P2002") {
            return res.status(409).json({
                message: "Email already registered"
            });
        }

        res.status(500).json({
            message: "Unable to create account"
        });
    }
});

// USER LOGIN API
app.post("/auth/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required"
            });
        }

        if (
            typeof email !== "string" ||
            typeof password !== "string"
        ) {
            return res.status(400).json({
                message: "Invalid input"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const user = await prisma.user.findUnique({
            where: {
                email: normalizedEmail
            }
        });

        if (!user) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const passwordMatches = await bcrypt.compare(
            password,
            user.passwordHash
        );

        if (!passwordMatches) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        if (!process.env.JWT_SECRET) {
            throw new Error("JWT_SECRET is not configured");
        }

        const token = jwt.sign(
            { userId: user.id },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN || "1d" }
        );

        res.status(200).json({
            message: "Login successful",
            user: {
                id: user.id,
                fullName: user.fullName,
                email: user.email
            },
            token
        });

    } catch (error) {
        console.error("Login error:", error);
        res.status(500).json({
            message: "Unable to login"
        });
    }
});

app.post("/meals", authenticateToken, async (req, res) => {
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
});


// -----------------------------------------------------------------------GET Api------------------------------------------------------------------------------------

// GET USER PROFILE
app.get("/profile", authenticateToken, async (req, res) => {
    try {
        const user = await prisma.user.findUnique({
            where: {
                id: req.user.userId
            },
            select: {
                id: true,
                fullName: true,
                email: true,
                bodyWeightKg: true,
                createdAt: true
            }
        });

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.json(user);

    } catch (error) {
        console.error("Profile retrieval error:", error);

        res.status(500).json({
            message: "Unable to retrieve profile"
        });
    }
});

app.get("/foods", async (req, res) => {
    try {
        const food = await prisma.food.findMany();
        res.json(food);
    }
    catch (error) {
        res.status(500).json({
    message: "Internal server error"
});
    }

});


app.get("/foods/:id", async (req, res) => {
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
    }
    catch (error) {
        res.status(500).json({
    message: "Internal server error"
});
    }
});


app.get("/foods/:id/servings", async (req, res) => {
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
});

app.get("/meals", authenticateToken, async (req, res) => {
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
            )
        {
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
});


app.get("/meals/total-calories", authenticateToken, async (req, res) => {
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
});


// ----------------------------------------------------------------------------PUT API------------------------------------------------------------------------------

// UPDATE USER PROFILE
app.put("/profile", authenticateToken, async (req, res) => {
    try {
        const { fullName, bodyWeightKg } = req.body;

        const data = {};

        if (Object.hasOwn(req.body, "fullName")) {
            if (
                typeof fullName !== "string" ||
                !fullName.trim() ||
                fullName.trim().length > 100
            ) {
                return res.status(400).json({
                    message: "Enter a valid full name"
                });
            }

            data.fullName = fullName.trim();
        }

        if (Object.hasOwn(req.body, "bodyWeightKg")) {
            if (bodyWeightKg === null) {
                data.bodyWeightKg = null;
            } else if (
                (typeof bodyWeightKg !== "number" && typeof bodyWeightKg !== "string") ||
                bodyWeightKg === "" ||
                !Number.isFinite(Number(bodyWeightKg)) ||
                Number(bodyWeightKg) <= 0 ||
                Number(bodyWeightKg) > 500
            ) {
                return res.status(400).json({
                    message: "Enter a valid body weight in kg"
                });
            } else {
                data.bodyWeightKg = Number(bodyWeightKg);
            }
        }

        if (Object.keys(data).length === 0) {
            return res.status(400).json({
                message: "No profile information provided"
            });
        }

        const updatedUser = await prisma.user.update({
            where: {
                id: req.user.userId
            },
            data,
            select: {
                id: true,
                fullName: true,
                email: true,
                bodyWeightKg: true
            }
        });

        res.json({
            message: "Profile updated successfully",
            user: updatedUser
        });

    } catch (error) {
        console.error("Profile update error:", error);

        res.status(500).json({
            message: "Unable to update profile"
        });
    }
});

app.put("/meals/:id", authenticateToken, async (req, res) => {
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
});


// ---------------------------------------------------------------------------DELETE API----------------------------------------------------------------------
app.delete("/meals/:id", authenticateToken, async (req, res) => {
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
});


const PORT = 3000;

async function startServer() {
    try {
        await prisma.$connect();
        console.log("MySQL connected successfully");

        app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        });

    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
}

startServer();




