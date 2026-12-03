import Hero from "../models/hero.js";
import Mission from "../models/mission.js";
import User from "../models/user.js";

/**
 * @param {Request} req 
 * @param {Response} res 
*/ 
export async function completeDetails(req, res) {
    const { name, abilities, description } = req.body;
    const { id: user } = req.user;

    const maxEnergy = Number(req.body.max_energy);
    const restLimit = Number(req.body.rest_limit);

    if (
        !name ||
        !abilities ||
        !description ||
        !user ||
        !Number.isInteger(maxEnergy) ||
        maxEnergy < 1 ||
        !Number.isFinite(restLimit) ||
        restLimit <= 0
    ) {
        return res.status(400).json({ message: "All fields must be provided.", successful: false })
    }

    try {
        const success = await Hero.create({
            name,
            abilities,
            description,
            energy: maxEnergy,
            max_energy: maxEnergy,
            rest_limit: restLimit,
            user
        })
        if ( success ) {
            return res.status(200).json({ message: "Hero registration completed.", successful: true })
        }
    } catch (error) {
        return res.status(500).json({ message: "Server Collapsed.", successful: "false" })
    }
}

/**
 * @param {Request} req
 * @param {Response} res
 */
export async function updateDetails(req, res) {
    const { name, abilities, description, energy } = req.body;
    const { id: _id } = req.user;

    try {
        const user = await User.findOne({ _id })
        const hero = await Hero.findOne({ user: user._id })
        const success = await Hero.updateOne({ user: user._id }, { 
            name: name ? name : hero.name, 
            abilities: abilities || hero.abilities,
            description: description ? description : hero.description,
            energy: !energy ? hero.energy : Math.min(Math.max(Number(energy), 0), hero.max_energy)
        })        

        if ( success ) {
            return res.status(200).json({ message: "Hero details updated successfully.", successful: true })
        }
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: "Server collapse.", successful: false });
    }
}

/**
 * @param {Request} req
 * @param {Response} res
 */
export async function getCalendar(req, res) {
    const { id: user } = req.user;

    try {
        const hero = await Hero.findOne({ user }).select("_id");
        if (!hero) {
            return res.status(404).json({ message: "Hero profile not found.", successful: false });
        }

        const today = new Date();
        const weekStart = new Date(Date.UTC(
            today.getUTCFullYear(),
            today.getUTCMonth(),
            today.getUTCDate()
        ));
        const daysSinceMonday = (weekStart.getUTCDay() + 6) % 7;
        weekStart.setUTCDate(weekStart.getUTCDate() - daysSinceMonday);

        const weekEnd = new Date(weekStart);
        weekEnd.setUTCDate(weekEnd.getUTCDate() + 7);

        const missions = await Mission.find({
            heroes: hero._id,
            deadline: { $gte: weekStart, $lt: weekEnd }
        }).sort({ deadline: 1 });

        return res.status(200).json({
            missions,
            week: { start: weekStart.toISOString(), end: weekEnd.toISOString() },
            message: "Calendar missions retrieved.",
            successful: true
        });
    } catch (error) {
        console.error("Failed to retrieve hero calendar:", error);
        return res.status(500).json({ message: "Server collapse.", successful: false });
    }
}

/**
 * @param {Request} req 
 * @param {Response} res 
*/
export async function completeMission(req, res) {    
    const { mission_id, status } = req.body;
    const { id: user } = req.user;
    try {
        const hero = await Hero.findOne({ user });

        if (!hero) {
            return res.status(400).json({ message: "You are not verified hero.", successful: false });
        }

        const mission = await Mission.findById(mission_id);
        if (!mission) {
            return res.status(400).json({ message: "Mission does not exist.", successful: false });
        }

        if (!mission.heroes.some((assignedHero) => assignedHero.equals(hero._id))) {
            return res.status(400).json({ message: "You are not assigned to this mission.", successful: false });
        }

        if (["COMPLETED", "completed", "FAILED", "failed"].includes(mission.status)) {
            return res.status(409).json({ message: "Mission already has a final status.", successful: false });
        }

        const updatedMission = await Mission.findOneAndUpdate(
            { _id: mission._id, status: mission.status },
            { $set: { status } },
            { new: true }
        );
        if (!updatedMission) {
            return res.status(409).json({ message: "Mission status has already changed.", successful: false });
        }

        const countChange = status === "completed" ? 1 : -1;
        const success_heroes = countChange > 0
            ? await Hero.updateMany(
                { _id: { $in: mission.heroes } },
                { $inc: { successful_mission_count: countChange } }
            )
            : await Hero.updateMany(
                { _id: { $in: mission.heroes }, successful_mission_count: { $gt: 0 } },
                { $inc: { successful_mission_count: countChange } }
            );

        const energy = Math.max(0, hero.energy - 1);
        const heroStatus = energy === 0 ? "RESTING" : "AVAILABLE";
        const resting_since = energy === 0 ? (hero.resting_since || new Date()) : null;
        const otherActiveMission = await Mission.exists({
            _id: { $ne: mission._id },
            heroes: hero._id,
            status: { $nin: ["COMPLETED", "completed", "failed"] }
        });

        const success_hero = await Hero.updateOne({ user }, {
            energy,
            status: energy === 0 ? "RESTING" : otherActiveMission ? "ON-MISSION" : heroStatus,
            availability: energy === 0 ? "STANDBY" : otherActiveMission ? "ON_MISSION" : "AVAILABLE",
            resting_since
        });

        if (success_heroes.acknowledged && success_hero.acknowledged) {
            const resultMessage = status === "completed" ? "Mission Completed." : "Mission Failed.";
            return res.status(200).json({ message: resultMessage, successful: true });
        }
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: "Server collapse.", successful: false });
    }
}