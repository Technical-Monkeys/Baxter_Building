import User from "../models/user.js";
import bcrypt from "bcrypt";

//Register
/**
 * @param {Request} req
 * @param {Response} res
*/
export const registerUser = async (req,res) => {
    try {
        const { name, codename, email, password, expertise, abilities } = req.body;
        if (
            !name?.trim() ||
            !codename?.trim() ||
            !email?.trim() ||
            typeof password !== "string" ||
            password.length < 6 ||
            !Array.isArray(abilities) ||
            abilities.length === 0 ||
            abilities.some((ability) => typeof ability !== "string" || !ability.trim())
        ) {
            return res.status(400).json({
                message: "Name, codename, valid email, a password of at least 6 characters, and at least one ability are required."
            });
        }
        const normalizedEmail = email.trim().toLowerCase();
        const existingUser = await User.findOne({ email: normalizedEmail });
        if(existingUser){
            return res.status(400).json({
                message: "An account with this email is already registered."
            });
        }
        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = await User.create({
            name: name.trim(),
            email: normalizedEmail,
            passwordHash: hashedPassword,
            application: {
                codename: codename.trim(),
                expertise: expertise?.trim() || "General Tactical Operations",
                abilities: [...new Set(abilities.map((ability) => ability.trim()))]
            }
        });
        return res.status(201).json({
            message: "User successfully registered",
            user:{
                id: String(newUser._id),
                name: newUser.name,
                email: newUser.email,
                role: newUser.role
            },
            hero: {
                id: String(newUser._id),
                name: newUser.name,
                codename: newUser.application.codename,
                email: newUser.email,
                abilities: newUser.application.abilities,
                expertise: newUser.application.expertise,
                status: "PENDING",
                availability: "AVAILABLE",
                fatigue: 0,
                completedMissions: 0,
                clearanceLevel: 1,
                joinedAt: newUser.createdAt.toISOString().slice(0, 10),
                avatarInitials: newUser.application.codename.split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase(),
                accentColor: "#06B6D4"
            }
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({ message: "An account with this email is already registered." });
        }
        console.error("Registration failed:", error);
        return res.status(500).json({ message: "Unable to register right now." });
    }
};