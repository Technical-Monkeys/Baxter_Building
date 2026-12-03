import { randomUUID } from "node:crypto";
import mongoose from "mongoose";
import Hero from "../models/hero.js";
import Mission from "../models/mission.js";
import User from "../models/user.js";

const avatarInitials = (value = "") =>
    value.split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase();

function serializeHero(hero, user, status = "APPROVED") {
    const codename = hero.codename || hero.name || user.name;
    return {
        id: String(hero._id),
        userId: String(user._id),
        name: user.name,
        codename,
        email: user.email,
        avatarInitials: avatarInitials(codename),
        accentColor: hero.accentColor || "#06B6D4",
        abilities: hero.abilities || [],
        expertise: hero.expertise || "General Tactical Operations",
        status,
        availability: hero.availability ||
            (hero.status === "ON-MISSION" ? "ON_MISSION" : hero.status === "RESTING" ? "STANDBY" : "AVAILABLE"),
        fatigue: hero.fatigue || 0,
        completedMissions: hero.completedMissions ?? hero.successful_mission_count ?? 0,
        clearanceLevel: hero.clearanceLevel || 1,
        joinedAt: (hero.joinedAt || user.createdAt || new Date()).toISOString().slice(0, 10)
    };
}

function serializeApplication(user) {
    const application = user.application && typeof user.application === "object"
        ? user.application
        : {};
    return {
        id: String(user._id),
        userId: String(user._id),
        name: user.name,
        codename: application.codename || user.name,
        email: user.email,
        avatarInitials: avatarInitials(application.codename || user.name),
        accentColor: "#06B6D4",
        abilities: application.abilities || [],
        expertise: application.expertise || "General Tactical Operations",
        status: "PENDING",
        availability: "AVAILABLE",
        fatigue: 0,
        completedMissions: 0,
        clearanceLevel: 1,
        joinedAt: user.createdAt.toISOString().slice(0, 10)
    };
}

function serializeMission(mission) {
    const status = {
        pending: "PENDING",
        working: "ONGOING",
        completed: "COMPLETED",
        failed: "COMPLETED"
    }[mission.status] || mission.status;
    const priority = (mission.priority || "MEDIUM").toUpperCase();
    return {
        id: String(mission._id),
        code: mission.code || `OP-${String(mission._id).slice(-8).toUpperCase()}`,
        title: mission.title,
        description: mission.description,
        requiredAbilities: mission.abilities,
        priority,
        status,
        sector: mission.sector || "Manhattan — Baxter Perimeter",
        startDate: (mission.startDate || mission.createdAt || mission.deadline).toISOString().slice(0, 10),
        deadline: mission.deadline.toISOString().slice(0, 10),
        assignedHeroIds: mission.heroes.map(String),
        createdBy: mission.createdBy
    };
}

function isMissionCompleted(status) {
    return status === "COMPLETED" || status === "completed" || status === "failed";
}

export async function getCurrentUser(req, res) {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: "Account not found." });
    const hero = user.role === "HERO" ? await Hero.findOne({ user: user._id }) : null;
    if (user.role === "HERO" && !hero) {
        return res.status(409).json({ message: "The approved hero profile is missing." });
    }
    return res.json({
        user: {
            id: String(user._id),
            name: user.name,
            email: user.email,
            role: user.role,
            hero: hero ? serializeHero(hero, user) : null
        }
    });
}

export async function listHeroes(req, res) {
    const [approved, pendingUsers] = await Promise.all([
        Hero.find().populate("user"),
        User.find({ role: "USER" }).sort({ createdAt: 1 })
    ]);
    const heroes = approved
        .filter((hero) => hero.user)
        .map((hero) => serializeHero(hero, hero.user))
        .concat(pendingUsers.map(serializeApplication));
    return res.json({ heroes });
}

export async function approveHero(req, res) {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return res.status(400).json({ message: "Invalid hero id." });
    }
    const user = await User.findOne({ _id: req.params.id, role: "USER" });
    if (!user) return res.status(404).json({ message: "Pending hero application not found." });
    const application = user.application && typeof user.application === "object"
        ? user.application
        : {};
    if (!application.codename || !Array.isArray(application.abilities) || !application.abilities.length) {
        return res.status(409).json({ message: "This application is missing required hero details." });
    }
    if (await Hero.exists({ name: application.codename })) {
        return res.status(409).json({ message: "That hero codename is already in use." });
    }

    const hero = await Hero.create({
        name: application.codename,
        codename: application.codename,
        expertise: application.expertise,
        abilities: application.abilities,
        description: application.expertise,
        energy: 100,
        max_energy: 100,
        rest_limit: 1,
        clearanceLevel: 5,
        user: user._id
    });
    user.role = "HERO";
    await user.save();
    return res.json({ hero: serializeHero(hero, user) });
}

export async function rejectHero(req, res) {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return res.status(400).json({ message: "Invalid hero id." });
    }
    const result = await User.deleteOne({ _id: req.params.id, role: "USER" });
    if (!result.deletedCount) return res.status(404).json({ message: "Pending hero application not found." });
    return res.json({ message: "Hero application rejected." });
}

export async function listMissions(req, res) {
    const missions = await Mission.find().sort({ createdAt: -1 });
    return res.json({ missions: missions.map(serializeMission) });
}

export async function createMission(req, res) {
    const {
        title, description, sector, priority, startDate, deadline, requiredAbilities
    } = req.body;
    const allowedPriorities = ["CRITICAL", "HIGH", "MEDIUM", "LOW"];
    if (
        typeof title !== "string" || !title.trim() ||
        typeof startDate !== "string" || !startDate ||
        typeof deadline !== "string" || !deadline ||
        (description !== undefined && typeof description !== "string") ||
        (sector !== undefined && typeof sector !== "string") ||
        !Array.isArray(requiredAbilities) || !requiredAbilities.length ||
        requiredAbilities.some((ability) => typeof ability !== "string" || !ability.trim()) ||
        !allowedPriorities.includes(priority)
    ) {
        return res.status(400).json({ message: "Valid title, abilities, priority, and date range are required." });
    }
    const start = new Date(startDate);
    const due = new Date(deadline);
    if (!Number.isFinite(start.getTime()) || !Number.isFinite(due.getTime()) || due < start) {
        return res.status(400).json({ message: "Valid title, abilities, priority, and date range are required." });
    }
    const code = `OP-BAXTER-${randomUUID().slice(0, 8).toUpperCase()}`;
    const mission = await Mission.create({
        code,
        title: title.trim(),
        description: description?.trim() || "Classified S.H.I.E.L.D. tactical containment directive.",
        sector: sector?.trim() || "Manhattan — Baxter Perimeter",
        priority,
        startDate: start,
        deadline: due,
        abilities: [...new Set(requiredAbilities.map((ability) => ability.trim()))],
        createdBy: "Director",
        heroes: []
    });
    return res.status(201).json({ mission: serializeMission(mission) });
}

export async function updateMissionStatus(req, res) {
    const { status } = req.body;
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return res.status(400).json({ message: "Invalid mission id." });
    }
    if (!["PENDING", "ONGOING", "COMPLETED"].includes(status)) {
        return res.status(400).json({ message: "Invalid mission status." });
    }
    const mission = await Mission.findById(req.params.id);
    if (!mission) return res.status(404).json({ message: "Mission not found." });
    if (mission.status === status) return res.json({ mission: serializeMission(mission) });
    if (isMissionCompleted(mission.status) && status === "PENDING") {
        return res.status(409).json({ message: "Completed missions cannot be reopened." });
    }
    const previousStatus = mission.status;
    const updatedMission = await Mission.findOneAndUpdate(
        { _id: mission._id, status: mission.status },
        { $set: { status } },
        { new: true }
    );
    if (!updatedMission) {
        return res.status(409).json({ message: "Mission status changed before this update was applied." });
    }

    if (status === "COMPLETED" || isMissionCompleted(previousStatus)) {
        const assigned = await Hero.find({ _id: { $in: mission.heroes } });
        for (const hero of assigned) {
            const otherActive = await Mission.exists({
                _id: { $ne: mission._id },
                heroes: hero._id,
                status: { $nin: ["COMPLETED", "completed", "failed"] }
            });
            hero.availability = status === "COMPLETED" && otherActive ? "ON_MISSION" :
                status === "COMPLETED" ? "AVAILABLE" : "ON_MISSION";
            if (status === "COMPLETED" && !isMissionCompleted(previousStatus)) {
                hero.completedMissions += 1;
                hero.successful_mission_count += 1;
                hero.fatigue = Math.min(100, hero.fatigue + 10);
            } else if (isMissionCompleted(previousStatus) && status !== "COMPLETED") {
                hero.completedMissions = Math.max(0, hero.completedMissions - 1);
                hero.successful_mission_count = Math.max(0, hero.successful_mission_count - 1);
            }
            await hero.save();
        }
    }
    return res.json({ mission: serializeMission(updatedMission) });
}

export async function assignHero(req, res) {
    const { heroId, assigned = true } = req.body;
    if (!mongoose.Types.ObjectId.isValid(req.params.id) || !mongoose.Types.ObjectId.isValid(heroId)) {
        return res.status(400).json({ message: "Valid mission and hero ids are required." });
    }
    const [mission, hero] = await Promise.all([
        Mission.findById(req.params.id),
        Hero.findById(heroId)
    ]);
    if (!mission || !hero) return res.status(404).json({ message: "Mission or hero not found." });
    if (assigned) {
        if (isMissionCompleted(mission.status)) {
            return res.status(409).json({ message: "Completed missions cannot be assigned." });
        }
        if (mission.heroes.some((id) => id.equals(hero._id))) {
            return res.status(409).json({ message: "Hero is already assigned to this mission." });
        }
        const user = await User.findById(hero.user);
        if (!user || user.role !== "HERO") {
            return res.status(403).json({ message: "Only approved heroes can be assigned." });
        }
        if (hero.availability !== "AVAILABLE") {
            return res.status(409).json({ message: "Hero is not currently available." });
        }
        const activeAssignment = await Mission.exists({
            heroes: hero._id,
            status: { $nin: ["COMPLETED", "completed", "failed"] }
        });
        if (activeAssignment) return res.status(409).json({ message: "Hero is already on an active mission." });
        mission.heroes.push(hero._id);
        mission.status = "ONGOING";
        hero.availability = "ON_MISSION";
    } else {
        if (!mission.heroes.some((id) => id.equals(hero._id))) {
            return res.status(409).json({ message: "Hero is not assigned to this mission." });
        }
        mission.heroes = mission.heroes.filter((id) => !id.equals(hero._id));
        const otherActive = await Mission.exists({
            _id: { $ne: mission._id },
            heroes: hero._id,
            status: { $nin: ["COMPLETED", "completed", "failed"] }
        });
        hero.availability = otherActive ? "ON_MISSION" : "AVAILABLE";
        if (!mission.heroes.length && mission.status === "ONGOING") mission.status = "PENDING";
    }
    await Promise.all([mission.save(), hero.save()]);
    return res.json({ mission: serializeMission(mission) });
}

export async function getHeroProfile(req, res) {
    const user = await User.findById(req.user.id);
    const hero = user?.role === "HERO" ? await Hero.findOne({ user: user._id }) : null;
    if (!user || !hero) return res.status(404).json({ message: "Hero profile not found." });
    return res.json({ hero: serializeHero(hero, user) });
}

export async function updateHeroProfile(req, res) {
    const { expertise, abilities, availability } = req.body;
    const user = await User.findById(req.user.id);
    const hero = user ? await Hero.findOne({ user: user._id }) : null;
    if (!hero) return res.status(404).json({ message: "Hero profile not found." });
    if (
        !Array.isArray(abilities) || !abilities.length ||
        abilities.some((ability) => typeof ability !== "string" || !ability.trim()) ||
        (expertise !== undefined && typeof expertise !== "string") ||
        !["AVAILABLE", "ON_MISSION", "STANDBY"].includes(availability)
    ) {
        return res.status(400).json({ message: "At least one ability and a valid availability are required." });
    }
    const activeAssignment = await Mission.exists({
        heroes: hero._id,
        status: { $nin: ["COMPLETED", "completed", "failed"] }
    });
    if (activeAssignment && availability !== "ON_MISSION") {
        return res.status(409).json({ message: "Availability cannot change while assigned to an active mission." });
    }
    if (!activeAssignment && availability === "ON_MISSION") {
        return res.status(409).json({ message: "Availability is set to ON_MISSION by mission assignments." });
    }
    if (availability === "STANDBY" && hero.availability !== "STANDBY") {
        hero.fatigue = Math.max(0, hero.fatigue - 15);
    }
    hero.expertise = expertise?.trim() || hero.expertise;
    hero.description = hero.expertise;
    hero.abilities = [...new Set(abilities.map((ability) => ability.trim()))];
    hero.availability = availability;
    await hero.save();
    return res.json({ hero: serializeHero(hero, user) });
}

export async function listHeroMissions(req, res) {
    const hero = await Hero.findOne({ user: req.user.id });
    if (!hero) return res.status(404).json({ message: "Hero profile not found." });
    const missions = await Mission.find({ heroes: hero._id }).sort({ deadline: 1 });
    return res.json({ missions: missions.map(serializeMission) });
}

export async function updateHeroMissionStatus(req, res) {
    const { status } = req.body;
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return res.status(400).json({ message: "Invalid mission id." });
    }
    if (!["ONGOING", "COMPLETED"].includes(status)) {
        return res.status(400).json({ message: "Invalid mission status." });
    }
    const hero = await Hero.findOne({ user: req.user.id });
    const mission = await Mission.findById(req.params.id);
    if (!hero || !mission || !mission.heroes.some((id) => id.equals(hero._id))) {
        return res.status(404).json({ message: "Assigned mission not found." });
    }
    if (isMissionCompleted(mission.status)) {
        return res.status(409).json({ message: "Mission is already completed." });
    }
    if (status === "COMPLETED") {
        const updatedMission = await Mission.findOneAndUpdate(
            { _id: mission._id, status: mission.status },
            { $set: { status: "COMPLETED" } },
            { new: true }
        );
        if (!updatedMission) {
            return res.status(409).json({ message: "Mission status changed before this update was applied." });
        }
        const assigned = await Hero.find({ _id: { $in: mission.heroes } });
        for (const assignedHero of assigned) {
            const otherActive = await Mission.exists({
                _id: { $ne: mission._id },
                heroes: assignedHero._id,
                status: { $nin: ["COMPLETED", "completed", "failed"] }
            });
            assignedHero.completedMissions += 1;
            assignedHero.successful_mission_count += 1;
            assignedHero.fatigue = Math.min(100, assignedHero.fatigue + 10);
            assignedHero.availability = otherActive ? "ON_MISSION" : "AVAILABLE";
            await assignedHero.save();
        }
    } else {
        const updatedMission = await Mission.findOneAndUpdate(
            { _id: mission._id, status: mission.status },
            { $set: { status } },
            { new: true }
        );
        if (!updatedMission) {
            return res.status(409).json({ message: "Mission status changed before this update was applied." });
        }
    }
    return res.json({ mission: serializeMission(await Mission.findById(mission._id)) });
}
