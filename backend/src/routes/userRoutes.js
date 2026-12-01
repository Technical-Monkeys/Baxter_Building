import { Router } from "express";
import authenticate from "../middleware/authenticate.js";
import { registerUser } from "../controllers/userController.js";
import { loginUser, logout } from "../services/authService.js";

const userRoutes = Router();

userRoutes.post("/register", registerUser);
userRoutes.post("/login", loginUser)
userRoutes.post("/logout", logout)

userRoutes.get('/me', authenticate, (req, res)=>{
    res.json({
        message: "Your Profile",
        userId: req.user.id
    });
});

export default userRoutes;