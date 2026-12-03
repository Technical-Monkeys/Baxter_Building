
import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },

    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },

    passwordHash: {
        type: String,
        required: true
    },

    role: {
        type: String,
        enum: ["USER", "HERO","ADMIN"],
        default: "USER"
    },

    application: {
        type: mongoose.Schema.Types.Mixed
    }

}, { timestamps: true });

const User = mongoose.models.User || mongoose.model("User", userSchema);

export default User;