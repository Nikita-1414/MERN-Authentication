import mongoose from "mongoose";

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI,{
            dbName: "MERNAuthentication",
        })
        console.log("Database connected successfully");
    } catch (error) {
        console.log("Failed to connect to database", error);
    }
}

export default connectDB;
