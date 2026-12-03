import mongoose, { model, Schema } from "mongoose"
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
        enum: ["LOW", "MEDIUM", "HIGH", "CRITICAL", "Low", "Medium", "High"],
        required: true
    },
    code: {
        type: String,
        unique: true,
        sparse: true
    },
    sector: {
        type: String,
        default: "Manhattan — Baxter Perimeter"
    },
    startDate: {
        type: Date,
        default: Date.now
    },
    createdBy: {
        type: String,
        default: "Director"
    },
    deadline: {
        type: Date,
        required: true
    },
    heroes: {
        type: [mongoose.Schema.Types.ObjectId],
        ref: "Hero"
    },
    status: {
        type: String,
        enum: ["PENDING", "ONGOING", "COMPLETED", "pending", "working", "completed", "failed"],
        default: "PENDING",
    }
    
},{timestamps: true})

const Mission = mongoose.models.Mission || model("Mission", MissionSchema);

export default Mission;