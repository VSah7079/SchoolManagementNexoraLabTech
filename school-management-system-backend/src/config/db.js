import mongoose from "mongoose";
import { seedDB } from "./seed.js";

const connectDB = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/smnexora");
        console.log(`MongoDB Connected: ${conn.connection.host}`);
        
        // Execute database seeding
        await seedDB();
    } catch (error) {
        console.error(`Database connection error: ${error instanceof Error ? error.message : error}`);
        process.exit(1);
    }
};

export default connectDB;
