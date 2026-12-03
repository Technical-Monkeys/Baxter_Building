import { Router } from "express";
import * as portalController from "../controllers/portalController.js";

const protectedRoutes = Router();

protectedRoutes.get("/heroes", portalController.listHeroes);
protectedRoutes.patch("/heroes/:id/approve", portalController.approveHero);
protectedRoutes.delete("/heroes/:id", portalController.rejectHero);
protectedRoutes.get("/missions", portalController.listMissions);
protectedRoutes.post("/missions", portalController.createMission);
protectedRoutes.patch("/missions/:id/status", portalController.updateMissionStatus);
protectedRoutes.patch("/missions/:id/assignment", portalController.assignHero);

export default protectedRoutes;