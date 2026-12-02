import User from "../models/user.js";
import bcrypt from "bcrypt"
import jwt from "jsonwebtoken"

//Login
/**
 * @param {Request} req
 * @param {Response} res
*/
export const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(404).json({
                message: "User not found!!"
            });
        }
        const matchValue = await bcrypt.compare(password, user.passwordHash);
        if (!matchValue) {
            return res.status(401).json({
                message: "Incorrect passsword"
            });
        }

        const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: "1d" });

        const cookieSetUp = {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 24 * 60 * 60 * 1000,
            path: "/"
        };

        res.cookie("token", token, cookieSetUp);
        return res.status(200).json({
            message: "Login successful"
        });
    } catch (error) {
        console.log(error.message);
        return res.status(400).json({
            message: "Server error"
        });
    }
};

//Logout
/**
 * @param {Request} req
 * @param {Response} res
*/
export const logout = (req, res) => {
    res.clearCookie("token", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/"
    });
    res.status(200).json({
        message: "Logged out successfully!!"
    });
};