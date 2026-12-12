require("dotenv").config();
if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is not configured");
}
const express = require("express");
const authenticateToken = require("./src/middleware/authMiddleware");
const authRoutes = require("./src/routes/authRoutes");
const foodRoutes = require("./src/routes/foodRoutes");
const profileRoutes = require("./src/routes/profileRoutes");
const mealRoutes = require("./src/routes/mealRoutes");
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

app.use("/auth", authRoutes);
app.use("/foods", foodRoutes);
app.use("/profile", authenticateToken, profileRoutes);
app.use("/meals", authenticateToken, mealRoutes);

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




