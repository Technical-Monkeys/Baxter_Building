import mongoose, { model, Schema } from "mongoose"
import Hero from "./hero.js";
const MissionSchema = new Schema({
    title: {
        type: String,
        required: true
    },
    description: {
        type: String,
        required: true
    },
    abilities: {
        type: [String],
        required: true
    },
    priority: {
        type: String,
        enum: ["Low", "Medium", "High"],
        required: true
    },
    deadline: {
        type: Date,
        required: true
    },
    heroes: {
        type: [mongoose.Schema.Types.ObjectId],
        ref: Hero
    },
    status: {
        type: String,
        enum: ["pending", "working", "completed", "failed"],
        default: "pending",
    }
    
},{timestamps: true})

const Mission = mongoose.models.Mission || model("Mission", MissionSchema);

export default Mission;