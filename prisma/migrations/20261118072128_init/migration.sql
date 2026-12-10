-- CreateTable
CREATE TABLE `Food` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(191) NOT NULL,
    `caloriesPer100g` DECIMAL(10, 2) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `FoodServing` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `foodId` INTEGER NOT NULL,
    `label` VARCHAR(191) NOT NULL,
    `unit` ENUM('GRAM', 'MILLILITER', 'PIECE', 'WHOLE', 'SLICE', 'CUP', 'BOWL', 'KATORI', 'GLASS', 'TABLESPOON', 'TEASPOON', 'SERVING') NOT NULL,
    `gramsPerServing` DECIMAL(10, 2) NOT NULL,

    UNIQUE INDEX `FoodServing_foodId_label_key`(`foodId`, `label`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `MealEntry` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `foodServingId` INTEGER NOT NULL,
    `mealType` ENUM('BREAKFAST', 'MORNING_SNACK', 'LUNCH', 'EVENING_SNACK', 'DINNER') NOT NULL,
    `quantity` DECIMAL(10, 2) NOT NULL,
    `totalWeightGrams` DECIMAL(10, 2) NOT NULL,
    `calories` DECIMAL(10, 2) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `FoodServing` ADD CONSTRAINT `FoodServing_foodId_fkey` FOREIGN KEY (`foodId`) REFERENCES `Food`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `MealEntry` ADD CONSTRAINT `MealEntry_foodServingId_fkey` FOREIGN KEY (`foodServingId`) REFERENCES `FoodServing`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
