import User from "../models/user.js";
import bcrypt from "bcrypt";

//Register
/**
 * @param {Request} req
 * @param {Response} res
*/
export const registerUser = async (req,res) => {
    try {
        const { name, email, password, application } = req.body;
        if(!name || !email || !password){
            return res.status(400).json({
                message: "All fields are required"
            });
        }
        const existingUser = await User.findOne({ email });
        if(existingUser){
            return res.status(400).json({
                message: "User already exists"
            });
        }
        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = await User.create({
            name,
            email,
            passwordHash: hashedPassword,
            application
        });
        res.status(201).json({
            message: "User successfully registered",
            user:{
                id: newUser.id,
                name: newUser.name
            }
        });
    } catch (error) {
        console.log(error.message);
        res.status(500).json({
            message: "Server error"
        });
    }
};