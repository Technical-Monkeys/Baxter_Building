import { Router } from "express";
import * as adminController from "../controllers/adminController.js";

const protectedRoutes = Router();

protectedRoutes.get("/pending-requests", adminController.pendingRequests)
protectedRoutes.post("/verify-hero", adminController.verifyHero)
protectedRoutes.post("/create-mission", adminController.createMission)
protectedRoutes.get("/hero-list", adminController.getHeroList)
protectedRoutes.get("/mission-list", adminController.getMissionList)
protectedRoutes.patch("/assign-heroes", adminController.assignHeroes)
protectedRoutes.patch("/update-details", adminController.updateDetails)

export default protectedRoutes;