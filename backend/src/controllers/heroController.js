import Hero from "../models/hero.js";
import Mission from "../models/mission.js";
import User from "../models/user.js";

/**
 * @param {Request} req 
 * @param {Response} res 
*/ 
export async function completeDetails(req, res) {
    const { name, ability, description } = req.body;   
    const { id: user } = req.user;
    
    let { energy } = req.body
    
    if ( !name || !ability || !description || !energy || !user ) {
        return res.status(400).json({ message: "All fields must be provided.", successful: false })
    }

    energy = energy < 10 ? energy : 10;

    try {
        const success = await Hero.create({ name, ability, description, energy, user })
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
    const { name, ability, description, energy } = req.body;
    const { id: _id } = req.user;

    try {
        console.log("try Branch", name, ability, description, energy)
        const user = await User.findOne({ _id })
        const hero = await Hero.findOne({ user: user._id })
        const success = await Hero.updateOne({ user: user._id }, { 
            name: name ? name : hero.name, 
            ability: ability ? ability : hero.ability, 
            description: description ? description : hero.description,
            energy: !energy ? hero.energy : energy > 10 ? 10 : energy 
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
export async function completeMission(req, res) {
    const { mission_id } = req.body;
    const { id: user } = req.user;
    try {
        const hero = await Hero.findOne({ user });

        if (!hero) {
            return res.status(400).json({ message: "You are not verified hero.", successful: false });
        }

        if (!( await Mission.exists({ _id : mission_id }) )) {
            return res.status(400).json({ message: "Mission does not exist.", successful: false });
        }
        const mission = await Mission.findOne({ _id : mission_id })

        if( !mission.heroes.includes(hero._id) ) {
            return res.status(400).json({ message: "You are not assigned to this mission.", successful: false });
        }

        const success_mission = await Mission.updateOne({ _id : mission_id }, { status: "compeleted" })

        let energy = hero.energy > 0 ? hero.energy - 1 : 0, status = energy == 0 ? "RESTING" : "AVAILABLE" ; 

        const success_hero = await Hero.updateOne({ user }, { energy, status });

        if ( success_mission && success_hero ) {
            return res.status(200).json({ message: "Mission Completed.", successful: true })
        }

    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: "Server collapse.", successful: false });
    }
}