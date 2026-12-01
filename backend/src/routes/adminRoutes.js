import { Router } from "express";
import authenticate from "../middleware/authenticate.js";
import authorize from "../middleware/authorize.js";
import * as adminController from "../controllers/adminController.js";
import { loginUser, logout } from "../services/authService.js";
import protectedRoutes from "./protectedroutes.js";

const adminRoutes = Router();

adminRoutes.post("/", adminController.bootStrap)
adminRoutes.post("/login", loginUser)
adminRoutes.post("/logout", logout)
adminRoutes.use("/func", authenticate, authorize("ADMIN"), protectedRoutes)

export default adminRoutes;