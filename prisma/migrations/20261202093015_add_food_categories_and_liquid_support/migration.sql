-- AlterTable
ALTER TABLE `Food` ADD COLUMN `caloriesPer100ml` DECIMAL(10, 2) NULL,
    ADD COLUMN `category` VARCHAR(191) NULL,
    ADD COLUMN `foodType` VARCHAR(191) NULL,
    ADD COLUMN `preparationState` VARCHAR(191) NULL,
    MODIFY `caloriesPer100g` DECIMAL(10, 2) NULL;

-- AlterTable
ALTER TABLE `FoodServing` ADD COLUMN `millilitersPerServing` DECIMAL(10, 2) NULL,
    MODIFY `gramsPerServing` DECIMAL(10, 2) NULL;

-- AlterTable
ALTER TABLE `MealEntry` ADD COLUMN `totalVolumeMl` DECIMAL(10, 2) NULL,
    MODIFY `totalWeightGrams` DECIMAL(10, 2) NULL;
