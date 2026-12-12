# FoodTracker — Food & Calorie Tracking Application

A full-stack food and calorie tracking application that helps users record their daily meals, calculate calorie intake, and monitor their daily nutrition.

**GitHub Repository:** https://github.com/reachlogeshkumar-devloper/Project-Food-Tracker

## Features

- **User Authentication:** Sign up and log in securely using JWT authentication.
- **Password Security:** Passwords are hashed using bcryptjs.
- **Food Catalogue:** Browse a shared food catalogue with available serving options.
- **Meal Tracking:** Add, view, update, and delete personal meal entries.
- **Meal Categories:** Organize meals into Breakfast, Morning Snacks, Lunch, Evening Snacks, and Dinner.
- **Flexible Serving Quantities:** Track food using supported serving units such as grams, milliliters, pieces, cups, bowls, and more.
- **Calorie Calculation:** Calculate calories based on the selected food, serving size, and quantity.
- **Daily Calorie Summary:** View total calorie intake for a selected date.
- **User Profile:** View and update profile information, including body weight.
- **User-specific Data:** Authenticated users can access and manage their own meal records.

## Technology Stack

| Technology | Purpose |
|---|---|
| JavaScript | Application programming |
| Node.js | Backend runtime |
| Express.js | Server and REST API development |
| MySQL | Relational database |
| Prisma ORM | Database access, schema management, and migrations |
| MariaDB Adapter | Connects Prisma Client to MySQL |
| JWT | User authentication |
| bcryptjs | Password hashing |
| HTML, CSS, JavaScript | Frontend development |
| Git & GitHub | Version control |

## Project Structure

```text
Project-Food-Tracker/
│
├── prisma/
│   ├── migrations/
│   ├── schema.prisma
│   └── seed-foods.js
│
├── public/
│   ├── app.js
│   ├── auth.js
│   ├── auth.css
│   ├── index.html
│   ├── login.html
│   ├── signup.html
│   ├── profile.html
│   ├── profile.js
│   └── style.css
│
├── src/
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── foodController.js
│   │   ├── mealController.js
│   │   └── profileController.js
│   │
│   ├── middleware/
│   │   └── authMiddleware.js
│   │
│   └── routes/
│       ├── authRoutes.js
│       ├── foodRoutes.js
│       ├── mealRoutes.js
│       └── profileRoutes.js
│
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
├── prisma7.config.ts
├── prismaClient.js
├── README.md
└── server.js
```

## Backend Architecture

The backend follows a modular architecture that separates API routes, business logic, authentication, and database operations.

- **Routes (`src/routes/`):** Define API endpoints and connect incoming requests to the appropriate controller functions.
- **Controllers (`src/controllers/`):** Handle request validation, business logic, database operations, and HTTP responses.
- **Middleware (`src/middleware/`):** Verifies JWT access tokens and protects routes that require authentication.
- **Prisma (`prisma/`):** Contains the database schema, migration files, and food catalogue seed script.
- **Prisma Client (`prismaClient.js`):** Initializes Prisma Client using the MariaDB adapter to communicate with the MySQL database.
- **Server (`server.js`):** Initializes the Express application, configures middleware, serves frontend files, and mounts API routes.

## Getting Started

### Prerequisites

- Node.js and npm
- MySQL Server
- Git

### 1. Clone the repository

```bash
git clone https://github.com/reachlogeshkumar-devloper/Project-Food-Tracker.git
```

### 2. Navigate to the project folder

```bash
cd Project-Food-Tracker
```

### 3. Install dependencies

```bash
npm install
```

### 4. Create the database

Create a MySQL database named:

```sql
CREATE DATABASE food_tracker_db;
```

### 5. Configure environment variables

Create your local `.env` file from the example:

**Windows PowerShell:**

```powershell
Copy-Item .env.example .env
```

Open `.env` and configure your own database credentials and JWT secret:

```env
DATABASE_URL="mysql://USER:PASSWORD@localhost:3306/food_tracker_db"
JWT_SECRET=replace_with_a_strong_random_secret
JWT_EXPIRES_IN=1d
```

Replace `USER` and `PASSWORD` with your MySQL credentials. Change port `3306` if your MySQL server uses a different port.

**Important:** Never upload your actual `.env` file or expose your database password or JWT secret.

### 6. Apply database migrations

```bash
npx prisma migrate deploy
```

### 7. Generate Prisma Client

```bash
npx prisma generate
```

### 8. Seed the food catalogue

```bash
npm run seed:foods
```

### 9. Start the application

```bash
npm start
```

The application will run at:

http://localhost:3000

## API Overview

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/signup` | Register a new user |
| POST | `/auth/login` | Authenticate a user |
| GET | `/foods` | Retrieve the food catalogue |
| GET | `/foods/:id` | Retrieve a food item |
| GET | `/foods/:id/servings` | Retrieve food serving options |
| POST | `/meals` | Add a meal |
| GET | `/meals` | Retrieve the authenticated user's meals |
| PUT | `/meals/:id` | Update a meal |
| DELETE | `/meals/:id` | Delete a meal |
| GET | `/meals/total-calories` | Retrieve daily calorie total |
| GET | `/profile` | Retrieve user profile |
| PUT | `/profile` | Update user profile |

### Authentication

The meal and profile endpoints are protected and require a valid JWT access token in the Authorization header.

```text
Authorization: Bearer YOUR_TOKEN
```

## Learning Outcomes

Through this project, I gained practical experience in:

- Building REST APIs using Node.js and Express.js.
- Designing relational database models using MySQL.
- Using Prisma ORM for database operations and migrations.
- Implementing JWT-based authentication.
- Hashing and verifying passwords.
- Managing user-specific records.
- Implementing CRUD operations.
- Validating API inputs and handling errors.
- Connecting frontend functionality with backend APIs.
- Organizing backend code using a modular architecture.

## Future Improvements

Planned enhancements for future versions:

- **Activity Tracking:** Allow users to record physical activities such as walking, running, and cycling.
- **Calories Burned:** Estimate calories burned based on activity duration, intensity, and user body weight.
- **Nutrition Tracking:** Extend tracking beyond calories to include protein, carbohydrates, and fats.
- **Progress Dashboard:** Provide visual summaries of daily and weekly calorie intake and activity progress.

---

**Developed as a hands-on full-stack development project using JavaScript, Node.js, Express.js, MySQL, and Prisma ORM.**