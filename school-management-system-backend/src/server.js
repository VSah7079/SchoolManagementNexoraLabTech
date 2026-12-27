import dotenv from "dotenv";
import app from "./app.js";
import connectDB from "./config/db.js";
import { startAutomationScheduler } from "./services/automation.service.js";

// Load environment variables
dotenv.config();

const PORT = process.env.PORT || 5000;

// Connect to Database and start server
connectDB()
    .then(() => {
        app.listen(PORT, () => {
            console.log(`Server running in ${process.env.NODE_ENV || "development"} mode on port ${PORT}`);
            startAutomationScheduler();
        });
    })
    .catch((error) => {
        console.error("Database connection initialization failure:", error);
    });
