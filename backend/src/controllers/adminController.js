import { hash } from "bcrypt";
import mongoose from "mongoose";
import Hero from "../models/hero.js";
import User from "../models/user.js";
import Mission from "../models/mission.js";
import { sendMissionAssignmentNotifications } from "../services/notificationService.js";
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
    const { mission_id, abilities: requestedAbilities } = req.body;
    try {
        let abilities = requestedAbilities;
        if (mission_id) {
            const mission = await Mission.findById(mission_id).select("abilities");
            if (!mission) {
                return res.status(404).json({ message: "Mission does not exist.", successful: false });
            }
            abilities = mission.abilities;
        }

        if (!Array.isArray(abilities) || !abilities.length || abilities.some((ability) => typeof ability !== "string" || !ability.trim())) {
            return res.status(400).json({ message: "No abilities were retrived.", successful: false })
        }

        const requiredAbilities = new Set(abilities.map((ability) => ability.trim()));
        const heroes = await Hero.find({
            abilities: { $in: [...requiredAbilities] },
            status: "AVAILABLE"
        });
        heroes.sort((first, second) => {
            const firstMatches = first.abilities.filter((ability) => requiredAbilities.has(ability)).length;
            const secondMatches = second.abilities.filter((ability) => requiredAbilities.has(ability)).length;
            return secondMatches - firstMatches ||
                second.successful_mission_count - first.successful_mission_count;
        });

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

    if (
        !_id ||
        !Array.isArray(heroes) ||
        !mongoose.Types.ObjectId.isValid(_id) ||
        heroes.some((heroId) => !mongoose.Types.ObjectId.isValid(heroId))
    ) {
        return res.status(400).json({ message: "A mission and valid hero ids are required.", successful: false });
    }

    try {
        const mission = await Mission.findById(_id);
        if (!mission) {
            return res.status(404).json({ message: "Mission does not exist.", successful: false });
        }

        const uniqueHeroIds = [...new Set(heroes.map(String))];
        const assignedHeroes = await Hero.find({ _id: { $in: uniqueHeroIds } })
            .populate("user", "name email");

        if (assignedHeroes.length !== uniqueHeroIds.length) {
            return res.status(400).json({ message: "One or more heroes do not exist.", successful: false });
        }

        const existingHeroIds = new Set(mission.heroes.map(String));
        const newlyAssignedHeroes = assignedHeroes.filter(
            (hero) => !existingHeroIds.has(String(hero._id))
        );

        const updatedMission = await Mission.findOneAndUpdate(
            { _id },
            { $set: { heroes: uniqueHeroIds } },
            { new: true }
        );
        if (!updatedMission) {
            return res.status(404).json({ message: "Mission does not exist.", successful: false });
        }

        const notificationResults = await sendMissionAssignmentNotifications(newlyAssignedHeroes, mission);
        const sentCount = notificationResults.filter((result) => result.sent).length;
        const failedCount = notificationResults.length - sentCount;

        return res.status(200).json({
            message: failedCount
                ? "Heroes assigned, but some notification emails could not be sent."
                : "Heroes assigned successfully.",
            successful: true,
            notifications: { sent: sentCount, failed: failedCount }
        });
    } catch (error) {
        console.error("Failed to assign heroes:", error);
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
