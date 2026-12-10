
const prisma = require("../prismaClient");

const foods = [
  // South Indian foods
  ["Idli", "South Indian", "VEG", "Prepared", 146],
  ["Plain dosa", "South Indian", "VEG", "Prepared", 168],
  ["Masala dosa", "South Indian", "VEG", "Prepared", 190],
  ["Uttapam", "South Indian", "VEG", "Prepared", 180],
  ["Medu vada", "South Indian", "VEG", "Fried", 280],
  ["Pongal", "South Indian", "VEG", "Prepared", 150],
  ["Upma", "South Indian", "VEG", "Prepared", 160],
  ["Appam", "South Indian", "VEG", "Prepared", 120],
  ["Puttu", "South Indian", "VEG", "Prepared", 180],
  ["Ven pongal", "South Indian", "VEG", "Prepared", 150],
  ["Sambar", "South Indian", "VEG", "Prepared", 70],
  ["Coconut chutney", "South Indian", "VEG", "Prepared", 250],
  ["Rasam", "South Indian", "VEG", "Prepared", 35],
  ["Curd rice", "South Indian", "VEG", "Prepared", 130],
  ["Lemon rice", "South Indian", "VEG", "Prepared", 170],

  // North Indian foods
  ["Chapati", "North Indian", "VEG", "Prepared", 297],
  ["Plain paratha", "North Indian", "VEG", "Prepared", 300],
  ["Aloo paratha", "North Indian", "VEG", "Prepared", 260],
  ["Poori", "North Indian", "VEG", "Fried", 300],
  ["Pav bhaji", "North Indian", "VEG", "Prepared", 180],
  ["Chole", "North Indian", "VEG", "Prepared", 165],
  ["Rajma curry", "North Indian", "VEG", "Prepared", 140],
  ["Dal tadka", "North Indian", "VEG", "Prepared", 130],
  ["Palak paneer", "North Indian", "VEG", "Prepared", 160],
  ["Paneer butter masala", "North Indian", "VEG", "Prepared", 220],
  ["Vegetable pulao", "North Indian", "VEG", "Prepared", 170],
  ["Jeera rice", "North Indian", "VEG", "Prepared", 150],
  ["Vegetable biryani", "North Indian", "VEG", "Prepared", 160],
  ["Chicken biryani", "North Indian", "NON_VEG", "Prepared", 200],
  ["Butter naan", "North Indian", "VEG", "Prepared", 310],

  // Rice, grains and millets
  ["White rice", "Grains", "VEG", "Cooked", 130],
  ["Brown rice", "Grains", "VEG", "Cooked", 123],
  ["Raw white rice", "Grains", "VEG", "Raw", 365],
  ["Raw brown rice", "Grains", "VEG", "Raw", 370],
  ["Ragi flour", "Millets", "VEG", "Raw", 336],
  ["Ragi porridge", "Millets", "VEG", "Prepared", 90],
  ["Bajra flour", "Millets", "VEG", "Raw", 361],
  ["Jowar flour", "Millets", "VEG", "Raw", 349],
  ["Oats", "Grains", "VEG", "Raw", 389],
  ["Cooked oats", "Grains", "VEG", "Cooked", 71],
  ["Wheat flour", "Grains", "VEG", "Raw", 364],
  ["Quinoa cooked", "Grains", "VEG", "Cooked", 120],

  // Pulses and legumes
  ["Raw chickpeas", "Pulses", "VEG", "Raw", 364],
  ["Boiled chickpeas", "Pulses", "VEG", "Boiled", 164],
  ["Boiled green gram", "Pulses", "VEG", "Boiled", 105],
  ["Raw green gram", "Pulses", "VEG", "Raw", 347],
  ["Boiled lentils", "Pulses", "VEG", "Boiled", 116],
  ["Raw masoor dal", "Pulses", "VEG", "Raw", 352],
  ["Boiled kidney beans", "Pulses", "VEG", "Boiled", 127],
  ["Raw toor dal", "Pulses", "VEG", "Raw", 343],

  // Vegetables
  ["Potato", "Vegetables", "VEG", "Raw", 77],
  ["Boiled potato", "Vegetables", "VEG", "Boiled", 87],
  ["Tomato", "Vegetables", "VEG", "Raw", 18],
  ["Onion", "Vegetables", "VEG", "Raw", 40],
  ["Carrot", "Vegetables", "VEG", "Raw", 41],
  ["Cucumber", "Vegetables", "VEG", "Raw", 15],
  ["Spinach", "Vegetables", "VEG", "Raw", 23],
  ["Cauliflower", "Vegetables", "VEG", "Raw", 25],
  ["Cabbage", "Vegetables", "VEG", "Raw", 25],
  ["Brinjal", "Vegetables", "VEG", "Raw", 25],
  ["Drumstick", "Vegetables", "VEG", "Raw", 37],
  ["Ladies finger", "Vegetables", "VEG", "Raw", 33],
  ["Pumpkin", "Vegetables", "VEG", "Raw", 26],
  ["Green peas", "Vegetables", "VEG", "Raw", 81],

  // Fruits
  ["Apple", "Fruits", "VEG", "Raw", 52],
  ["Banana", "Fruits", "VEG", "Raw", 89],
  ["Mango", "Fruits", "VEG", "Raw", 60],
  ["Orange", "Fruits", "VEG", "Raw", 47],
  ["Papaya", "Fruits", "VEG", "Raw", 43],
  ["Watermelon", "Fruits", "VEG", "Raw", 30],
  ["Guava", "Fruits", "VEG", "Raw", 68],
  ["Pomegranate", "Fruits", "VEG", "Raw", 83],
  ["Pineapple", "Fruits", "VEG", "Raw", 50],
  ["Grapes", "Fruits", "VEG", "Raw", 69],

  // Dairy and eggs
  ["Whole milk", "Dairy", "VEG", "Prepared", 61],
  ["Curd", "Dairy", "VEG", "Prepared", 98],
  ["Paneer", "Dairy", "VEG", "Prepared", 265],
  ["Butter", "Dairy", "VEG", "Prepared", 717],
  ["Cheese", "Dairy", "VEG", "Prepared", 350],
  ["Boiled egg", "Eggs", "EGG", "Boiled", 155],
  ["Raw whole egg", "Eggs", "EGG", "Raw", 143],

  // Meat and fish
  ["Chicken breast", "Meat", "NON_VEG", "Raw", 120],
  ["Cooked chicken breast", "Meat", "NON_VEG", "Cooked", 165],
  ["Mutton", "Meat", "NON_VEG", "Raw", 294],
  ["Cooked fish", "Seafood", "NON_VEG", "Cooked", 150],
  ["Prawns", "Seafood", "NON_VEG", "Raw", 99],
  ["Sardine", "Seafood", "NON_VEG", "Raw", 208],

  // Snacks and sweets
  ["Samosa", "Snacks", "VEG", "Fried", 260],
  ["Pakora", "Snacks", "VEG", "Fried", 280],
  ["Murukku", "Snacks", "VEG", "Fried", 500],
  ["Mixture", "Snacks", "VEG", "Fried", 500],
  ["Roasted peanuts", "Snacks", "VEG", "Roasted", 585],
  ["Boiled sweet corn", "Snacks", "VEG", "Boiled", 96],
  ["Gulab jamun", "Sweets", "VEG", "Prepared", 320],
  ["Jalebi", "Sweets", "VEG", "Fried", 400],
  ["Laddu", "Sweets", "VEG", "Prepared", 420],
  ["Mysore pak", "Sweets", "VEG", "Prepared", 500],

  // Raw cooking ingredients
  ["Sunflower oil", "Cooking Ingredients", "VEG", "Raw", 884],
  ["Coconut oil", "Cooking Ingredients", "VEG", "Raw", 892],
  ["Groundnut oil", "Cooking Ingredients", "VEG", "Raw", 884],
  ["Ghee", "Cooking Ingredients", "VEG", "Prepared", 900],
  ["Sugar", "Cooking Ingredients", "VEG", "Raw", 387],
  ["Jaggery", "Cooking Ingredients", "VEG", "Raw", 383],
  ["Salt", "Cooking Ingredients", "VEG", "Raw", 0],
  ["Desiccated coconut", "Cooking Ingredients", "VEG", "Raw", 660],
  ["Fresh coconut", "Cooking Ingredients", "VEG", "Raw", 354],
  ["Almonds", "Nuts and Seeds", "VEG", "Raw", 579],
  ["Cashews", "Nuts and Seeds", "VEG", "Raw", 553],
  ["Walnuts", "Nuts and Seeds", "VEG", "Raw", 654],
  ["Flax seeds", "Nuts and Seeds", "VEG", "Raw", 534],
  ["Sesame seeds", "Nuts and Seeds", "VEG", "Raw", 573],
  ["Chia seeds", "Nuts and Seeds", "VEG", "Raw", 486],
  ["Peanuts", "Nuts and Seeds", "VEG", "Raw", 567],
  ["Turmeric powder", "Spices", "VEG", "Raw", 312],
  ["Chilli powder", "Spices", "VEG", "Raw", 282],
  ["Coriander powder", "Spices", "VEG", "Raw", 298],
  ["Cumin seeds", "Spices", "VEG", "Raw", 375],
  ["Black pepper", "Spices", "VEG", "Raw", 251],
  ["Garlic", "Cooking Ingredients", "VEG", "Raw", 149],
  ["Ginger", "Cooking Ingredients", "VEG", "Raw", 80],
  ["Tamarind", "Cooking Ingredients", "VEG", "Raw", 239],

  // Beverages (calories per 100 ml)
  ["Plain water", "Beverages", "VEG", "Prepared", null, 0],
  ["Black tea", "Beverages", "VEG", "Prepared", null, 1],
  ["Milk tea", "Beverages", "VEG", "Prepared", null, 40],
  ["Black coffee", "Beverages", "VEG", "Prepared", null, 2],
  ["Filter coffee with milk", "Beverages", "VEG", "Prepared", null, 35],
  ["Buttermilk", "Beverages", "VEG", "Prepared", null, 25],
  ["Coconut water", "Beverages", "VEG", "Raw", null, 19],
  ["Orange juice", "Beverages", "VEG", "Prepared", null, 45],
  ["Lemon juice", "Beverages", "VEG", "Prepared", null, 25],
  ["Sugarcane juice", "Beverages", "VEG", "Prepared", null, 60],
  ["Soft drink", "Beverages", "VEG", "Prepared", null, 42],
];

async function main() {
  let added = 0;
  let skipped = 0;

  for (const item of foods) {
    const [name, category, foodType, preparationState, caloriesPer100g, caloriesPer100ml] = item;

    const existing = await prisma.food.findFirst({
      where: { name }
    });

    if (existing) {
      skipped++;
      continue;
    }
    const isLiquid = caloriesPer100ml != null;
    await prisma.food.create({
      data: {
        name,
        category,
        foodType,
        preparationState,
        caloriesPer100g,
        caloriesPer100ml,
        servings: {
          create: isLiquid
            ? {
              label: "100 ml",
              unit: "MILLILITER",
              millilitersPerServing: 100,
            }
            : {
              label: "1 gram",
              unit: "GRAM",
              gramsPerServing: 1,
            },
        },
      },
    });

    added++;
  }

  console.log(`Catalogue complete. Added: ${added}, skipped: ${skipped}`);
}

main()
  .catch((error) => {
    console.error("Food catalogue seeding failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
