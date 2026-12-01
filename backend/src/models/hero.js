import mongoose from "mongoose";
import User from "./user.js";

const heroSchema = new mongoose.Schema({
    name:{
        type: String,
        trim: true,
        unique: true
    },
    status:{
        type: String,
        enum: ["RESTING","ON-MISSION","AVAILABLE"],
        default: "AVAILABLE"
    },
    ability: {
        type: String,
        required: true
    },
    description: {
        type: String,
        required: true    
    },
    energy: {
        type: Number,
        required: true    
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: User,
        required: true
    }
});

const Hero = mongoose.models.Hero || mongoose.model("Hero", heroSchema);

export default Hero;