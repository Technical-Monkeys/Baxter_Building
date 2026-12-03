import Hero from "../models/hero.js";

const RECOVERY_CHECK_INTERVAL_MS = 60 * 1000;
const MILLISECONDS_PER_HOUR = 60 * 60 * 1000;

export async function startHeroRecoveryService() {
    let recoveryInProgress = false;

    const recoverRestingHeroes = async () => {
        if (recoveryInProgress) {
            return;
        }

        recoveryInProgress = true;
        try {
            const now = Date.now();
            const restingHeroes = await Hero.find({
                status: "RESTING",
                resting_since: { $ne: null }
            });

            for (const hero of restingHeroes) {
                if (
                    !(hero.resting_since instanceof Date) ||
                    !Number.isFinite(hero.max_energy) ||
                    !Number.isFinite(hero.rest_limit) ||
                    hero.rest_limit <= 0
                ) {
                    console.error(`Hero ${hero._id} has invalid recovery data.`);
                    continue;
                }

                const restingDuration = hero.rest_limit * MILLISECONDS_PER_HOUR;
                if (now - hero.resting_since.getTime() < restingDuration) {
                    continue;
                }

                await Hero.updateOne(
                    { _id: hero._id, status: "RESTING", resting_since: hero.resting_since },
                    {
                        $set: {
                            status: "AVAILABLE",
                            availability: "AVAILABLE",
                            energy: hero.max_energy,
                            resting_since: null
                        }
                    }
                );
            }
        } catch (error) {
            console.error("Hero recovery service failed:", error);
        } finally {
            recoveryInProgress = false;
        }
    };

    await recoverRestingHeroes();
    setInterval(recoverRestingHeroes, RECOVERY_CHECK_INTERVAL_MS);
}
