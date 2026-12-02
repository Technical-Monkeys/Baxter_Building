import { hash } from "bcrypt";
import Hero from "../models/hero.js";
import User from "../models/user.js";
import Mission from "../models/mission.js";
// import { boardRefresh } from "../services/boardService.js";

/**
 * @param {Request} req
 * @param {Response} res
*/
export async function pendingRequests(req, res) {
    try {
        const requests = await User.find({ role: "USER" })
        if ( !requests.length ) {
            return res.status(200).json({ message: "No requests for pending heroes.", successful: true })
        }
        return res.status(200).json({ requests, message: "List of requests for pending heroes.", successful: true })
    } catch (error) {
        return res.status(500).json({ message: "Server collapsed.", successful: false })       
    }
}

/**
 * @param {Request} req
 * @param {Response} res
*/
export async function verifyHero(req, res) {
    const { user_id: _id } = req.body;
    try {        
        if ( !_id ) {
            return res.status(400).json({ message: "User id is not provided.", successful: false })
        }
        const success = await User.updateOne({ _id }, { role: "HERO" })
        if ( success ) {
            return res.status(200).json({ message: `Hero with id: ${_id} is now verified`, successful: true })
        } 
    } catch (error) {
        return res.status(500).json({ message: "Server collapsed.", successful: false })       
    }
}

/**
 * @param {Request} req 
 * @param {Response} res 
*/
export async function createMission(req, res) {
    const { title, description, abilities, priority, deadline } = req.body;
    try {
        if ( !title || !description || !abilities || !priority || !deadline ) {
            return res.status(400).json({ message: "All fields must be filled.", successful: false })
        }
        if ( await Mission.create({ title, description, abilities, priority, deadline }) ) {
            // boardRefresh();
            return res.status(200).json({ message: "Mission created successfully.", successful: true })
        }
    } catch (error) {
        console.log(error)
        return res.status(500).json({ message: "Server collapsed.", successful: false })       
    }
}

/**
 * @param {Request} req
 * @param {Response} res
*/
export async function getHeroList(req, res) {
    const { abilities } = req.body;
    try {
        if ( !abilities ) {
            return res.status(400).json({ message: "No abilities were retrived.", successful: false })
        }
        const heroes = [];
        for (const ability of abilities) {
            const found = await Hero.find({ ability, status: "AVAILABLE" });
            heroes.push(...found);
        }
        return res.status(200).json({ heroes, message: "Retrived Heroes", successful: true })
    } catch (error) {
        return res.status(500).json({ message: "Server collapsed.", successful: false })           
    }
}

/**
 * @param {Request} req
 * @param {Response} res
*/
export async function getMissionList(req, res) {
    try {
        const missions = await Mission.find({ status: "pending" }, null, { sort: { deadline: -1, priority: 1 } })
        return res.status(200).json({ missions, message: "Retrived Pending Missions", successful: true })
    } catch (error) {
        return res.status(500).json({ message: "Server collapsed.", successful: false })           
    }
}

/**
 * @param {Request} req
 * @param {Response} res
*/
export async function  assignHeroes(req, res) {
    const { mission_id: _id, heroes } = req.body;
    try {
        if ( !heroes ) {
            return res.status(400).json({ message: "No heroes were retrieved.", successful: false })
        }
        const success = await Mission.findOneAndUpdate({ _id }, { heroes });
        if ( success ) {
            return res.status(200).json({ message: "Heroes assigned successfully.", successful: true })
        }
    } catch (error) {
        return res.status(500).json({ message: "Server collapsed.", successful: false })           
    }
}

/**
 * @param {Request} req
 * @param {Response} res
*/
export async function bootStrap(req, res) {
    const { name, email, password } = req.body;
    
    try {
        if ( name != process.env.NAME || email != process.env.EMAIL || password != process.env.PASSWD) {
            return res.status(400).json({ message: "Incorrect details access denied.", successful: true })
        }
        const passwordHash = await hash(password, 12);
        const admin = await User.create({ name, email, passwordHash, role: "ADMIN" })

        if ( admin ) {
            return res.status(200).json({ message: "Admin bootstraped successfully.", successful: true })
        }
    } catch (error) {
        return res.status(500).json({ message: "Server collapsed.", successful: false })           
    }
}

/**
 * @param {Request} req
 * @param {Response} res
*/
export async function updateDetails(req, res) {
    const { name, email, password } = req.body;
    const {  id: _id } = req.user;

    try {
        const admin = await User.findOne({ _id })
        
        let success = await User.updateOne({ _id }, {
            name: !name ? admin.name : name, 
            email: !email ? admin.email : email, 
        })
        
        if (password) {
            const passwordHash = await hash(password, 12);
            success = await User.updateOne({ _id }, { passwordHash })  
        }

        if ( success ) {
            return res.status(200).json({ message: "Details updated successfully.", successful: true })
        }
    } catch (error) {
        return res.status(500).json({ message: "Server collapsed.", successful: false })           
    }
}
