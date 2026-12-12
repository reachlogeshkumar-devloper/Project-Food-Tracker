const prisma = require("../../prismaClient");

// GET USER PROFILE
const getProfile = async (req, res) => {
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
};

// UPDATE USER PROFILE
const updateProfile = async (req, res) => {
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
};

module.exports = {
    getProfile,
    updateProfile
};