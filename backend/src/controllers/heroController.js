import Hero from "../models/hero.js";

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