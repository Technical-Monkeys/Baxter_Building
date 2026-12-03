import nodemailer from "nodemailer";

function createTransporter() {
    const host = process.env.SMTP_HOST;
    const port = Number(process.env.SMTP_PORT);
    const user = process.env.SMTP_USER;
    const password = process.env.SMTP_PASSWORD;

    if (!host || !Number.isInteger(port) || port < 1 || port > 65535 || !user || !password) {
        throw new Error("SMTP_HOST, SMTP_PORT, SMTP_USER, and SMTP_PASSWORD must be configured.");
    }

    return nodemailer.createTransport({
        host,
        port,
        secure: process.env.SMTP_SECURE === "true" ||
            (process.env.SMTP_SECURE === undefined && port === 465),
        auth: { user, pass: password }
    });
}

export async function sendMissionAssignmentNotifications(heroes, mission) {
    if (!heroes.length) {
        return [];
    }

    let transporter;
    try {
        transporter = createTransporter();
    } catch (error) {
        console.error("Could not configure mission assignment email:", error);
        return heroes.map((hero) => ({ heroId: String(hero._id), sent: false }));
    }

    const from = process.env.SMTP_FROM || process.env.SMTP_USER;
    const results = await Promise.allSettled(heroes.map(async (hero) => {
        if (!hero.user?.email) {
            throw new Error(`Hero ${hero._id} has no email address.`);
        }

        await transporter.sendMail({
            from,
            to: hero.user.email,
            subject: `You have been assigned to ${mission.title}`,
            text: [
                `Hello ${hero.user.name || hero.name},`,
                "",
                `You have been assigned to the mission "${mission.title}".`,
                "",
                mission.description,
                "",
                `Deadline: ${mission.deadline.toISOString()}`
            ].join("\n")
        });
    }));

    return results.map((result, index) => {
        const heroId = String(heroes[index]._id);
        if (result.status === "fulfilled") {
            return { heroId, sent: true };
        }

        console.error(`Mission assignment email failed for hero ${heroId}:`, result.reason);
        return { heroId, sent: false };
    });
}
