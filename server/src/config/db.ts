import mongoose from "mongoose"
import dotenv from "dotenv"

dotenv.config();

const connectDB = async (): Promise<void> => {
    try {
        await mongoose.connect(process.env.MONGODB_URI as string, { retryWrites: false }) // The 
        console.log("Database connected successfully")
    } catch (error) {
        console.error("Error connecting to the database", error)
        process.exit(1)
    }
}

export default connectDB;