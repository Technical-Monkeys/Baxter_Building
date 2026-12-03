import { Router } from "express";
import authenticate from "../middleware/authenticate.js";
import { registerUser } from "../controllers/userController.js";
import { loginUser, logout } from "../services/authService.js";
import * as portalController from "../controllers/portalController.js";

const userRoutes = Router();

userRoutes.post("/register", registerUser);
userRoutes.post("/login", loginUser)
userRoutes.post("/logout", logout)

userRoutes.get("/me", authenticate, portalController.getCurrentUser);

export default userRoutes;