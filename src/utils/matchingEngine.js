/**
 * Returns true if a hero is currently unavailable OR already assigned
 * to any mission that is not COMPLETED.
 */
export function isHeroOnActiveMission(hero, allMissions) {
  if (hero.availability !== 'AVAILABLE') {
    return true;
  }

  return allMissions.some(
    (mission) =>
      mission.status !== 'COMPLETED' &&
      mission.assignedHeroIds.includes(hero.id)
  );
}

/**
 * Returns ONLY approved, currently AVAILABLE heroes who match the mission's
 * required abilities, ranked from highest match % to lowest.
 * Heroes already on any active mission are excluded from the list completely.
 */
export function getEligibleMatchingHeroes(heroes, mission, allMissions) {
  const required = mission.requiredAbilities || [];

  return heroes
    // 1. Keep ONLY approved heroes who are free (not on any active mission)
    .filter(
      (hero) =>
        hero.status === 'APPROVED' && !isHeroOnActiveMission(hero, allMissions)
    )
    // 2. Compare each available hero's abilities against the mission's criteria
    .map((hero) => {
      const matchedAbilities = required.filter((ab) =>
        hero.abilities.includes(ab)
      );
      const missingAbilities = required.filter(
        (ab) => !hero.abilities.includes(ab)
      );

      const matchScore =
        required.length > 0
          ? Math.round((matchedAbilities.length / required.length) * 100)
          : 100;

      return {
        hero,
        matchScore,
        matchedAbilities,
        missingAbilities,
      };
    })
    // 3. Keep ONLY heroes who match at least 1 required ability
    .filter((entry) =>
      required.length === 0 ? true : entry.matchedAbilities.length > 0
    )
    // 4. Sort best match first
    .sort((a, b) => b.matchScore - a.matchScore);
}