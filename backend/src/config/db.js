import mongoose from "mongoose";

const connectDB = async () => {
    try {
        const URI = process.env.MONGODB_URI;
        await mongoose.connect(URI,{
            dbName:"Baxter"
        });
        console.log("Mongodb connected successfully.");
    } catch (error) {
        console.error("MongoDB Connection Failed:", error.message);
        process.exit(1);
    }
};

export default connectDB;