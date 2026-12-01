import { Router } from "express";
import * as heroController from "../controllers/heroController.js"

const heroRoutes = Router();

// 2 dec 2026 //
heroRoutes.get("/", (req, res) => {
    console.log("I am a hero")
    return res.json({ message: "I am a hero" })
})
heroRoutes.post('/complete-details', heroController.completeDetails)
heroRoutes.patch('/update-details', heroController.completeDetails)
heroRoutes.post('/complete-mission', heroController.completeDetails)

export default heroRoutes