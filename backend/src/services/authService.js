import User from "../models/user.js";
import bcrypt from "bcrypt"
import jwt from "jsonwebtoken"
import Hero from "../models/hero.js";

function publicHero(hero, user) {
    if (!hero) return null;
    const codename = hero.codename || hero.name || user.name;
    const restingSince = hero.resting_since || null;
    const restCompletesAt = hero.status === "RESTING" && restingSince
        ? new Date(restingSince.getTime() + hero.rest_limit * 60 * 60 * 1000)
        : null;
    const availability = hero.status === "RESTING"
        ? "STANDBY"
        : hero.status === "ON-MISSION"
          ? "ON_MISSION"
          : hero.availability || "AVAILABLE";
    return {
        id: String(hero._id),
        userId: String(user._id),
        name: user.name,
        codename,
        email: user.email,
        avatarInitials: codename.split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase(),
        accentColor: hero.accentColor,
        abilities: hero.abilities,
        expertise: hero.expertise,
        status: "APPROVED",
        availability,
        recoveryStatus: hero.status || "AVAILABLE",
        energy: hero.energy,
        maxEnergy: hero.max_energy,
        restLimit: hero.rest_limit,
        restingSince: restingSince?.toISOString() || null,
        restCompletesAt: restCompletesAt?.toISOString() || null,
        fatigue: hero.fatigue,
        completedMissions: hero.completedMissions,
        clearanceLevel: hero.clearanceLevel,
        joinedAt: (hero.joinedAt || user.createdAt || new Date()).toISOString().slice(0, 10)
    };
}

//Login
/**
 * @param {Request} req
 * @param {Response} res
*/
export const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ message: "Email and password are required." });
        }
        const user = await User.findOne({ email: email.trim().toLowerCase() });
        if (!user) {
            return res.status(404).json({
                message: "Invalid email or password."
            });
        }
        const matchValue = await bcrypt.compare(password, user.passwordHash);
        if (!matchValue) {
            return res.status(401).json({ message: "Invalid email or password." });
        }
        if (user.role === "USER") {
            return res.status(403).json({ message: "Your hero registration is awaiting administrator approval." });
        }

        const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: "1d" });
        const hero = user.role === "HERO" ? await Hero.findOne({ user: user._id }) : null;

        res.cookie("token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 24 * 60 * 60 * 1000,
            path: "/"
        });
        return res.status(200).json({
            message: "Login successful.",
            token,
            user: {
                id: String(user._id),
                name: user.name,
                email: user.email,
                role: user.role,
                hero: publicHero(hero, user)
            }
        });
    } catch (error) {
        console.error("Login failed:", error);
        return res.status(500).json({ message: "Unable to log in right now." });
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