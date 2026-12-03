import mongoose from "mongoose";
const heroSchema = new mongoose.Schema({
    name:{
        type: String,
        trim: true,
        unique: true
    },
    status:{
        type: String,
        enum: ["RESTING", "AVAILABLE", "ON-MISSION"],
        default: "AVAILABLE"
    },
    availability: {
        type: String,
        enum: ["AVAILABLE", "ON_MISSION", "STANDBY"],
        default: "AVAILABLE"
    },
    codename: {
        type: String,
        trim: true
    },
    expertise: {
        type: String,
        trim: true,
        default: "General Tactical Operations"
    },
    fatigue: {
        type: Number,
        default: 0,
        min: 0,
        max: 100
    },
    clearanceLevel: {
        type: Number,
        default: 1,
        min: 1
    },
    accentColor: {
        type: String,
        default: "#06B6D4"
    },
    joinedAt: {
        type: Date,
        default: Date.now
    },
    abilities: {
        type: [{ type: String, trim: true }],
        required: true
    },
    description: {
        type: String,
        required: true    
    },
    energy: {
        type: Number,
        required: true,
        min: 0
    },
    max_energy: {
        type: Number,
        required: true,
        min: 1,
        validate: Number.isInteger
    },
    rest_limit: {
        type: Number,
        required: true,
        min: 0,
        validate: {
            validator: (value) => value > 0,
            message: "Rest limit must be greater than zero."
        }
    },
    resting_since: {
        type: Date,
        default: null
    },
    successful_mission_count: {
        type: Number,
        default: 0,
        min: 0
    },
    completedMissions: {
        type: Number,
        default: 0,
        min: 0
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    }
});

const Hero = mongoose.models.Hero || mongoose.model("Hero", heroSchema);

export default Hero;