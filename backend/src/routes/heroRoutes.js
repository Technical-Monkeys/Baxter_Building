import { Router } from "express";
import * as heroController from "../controllers/heroController.js"
import * as portalController from "../controllers/portalController.js";

const heroRoutes = Router();

heroRoutes.get("/profile", portalController.getHeroProfile);
heroRoutes.patch("/profile", portalController.updateHeroProfile);
heroRoutes.get("/missions", portalController.listHeroMissions);
heroRoutes.patch("/missions/:id/status", portalController.updateHeroMissionStatus);
heroRoutes.post('/complete-details', heroController.completeDetails)
heroRoutes.patch('/update-details', heroController.updateDetails)
heroRoutes.get('/calendar', heroController.getCalendar)
heroRoutes.patch('/complete-mission', heroController.completeMission)

export default heroRoutes