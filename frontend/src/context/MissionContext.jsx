import { createContext, useContext, useState } from 'react';
import { INITIAL_MISSIONS } from '../data/mockData';
import { isHeroOnActiveMission } from '../utils/matchingEngine';
import { useAuth } from './AuthContext';

const MissionContext = createContext(null);

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function MissionProvider({ children }) {
  const { heroes, setHeroes } = useAuth();

  const [missions, setMissions] = useState(() =>
    readStorage('baxter_missions', INITIAL_MISSIONS)
  );

  const persistMissions = (updatedList) => {
    setMissions(updatedList);
    localStorage.setItem('baxter_missions', JSON.stringify(updatedList));
  };

  // From Branch 4: Create a brand-new mission directive
  const createMission = ({
    title,
    description,
    sector,
    priority,
    startDate,
    deadline,
    requiredAbilities,
  }) => {
    const codeNumber = Math.floor(100 + Math.random() * 899);

    const newMission = {
      id: `m-${Date.now()}`,
      code: `OP-BAXTER-${codeNumber}`,
      title: title.trim(),
      description:
        description.trim() || 'Classified S.H.I.E.L.D. tactical containment directive.',
      sector: sector.trim() || 'Manhattan — Baxter Perimeter',
      priority,
      status: 'PENDING',
      startDate,
      deadline,
      requiredAbilities,
      assignedHeroIds: [],
      createdBy: 'Director Nick Fury',
    };

    persistMissions([newMission, ...missions]);
    return newMission;
  };

  // NEW IN BRANCH 7: Update mission status (PENDING / ONGOING / COMPLETED)
  // Automatically frees assigned heroes & increments completedMissions when a mission finishes!
  const updateMissionStatus = (missionId, newStatus) => {
    const target = missions.find((m) => m.id === missionId);
    if (!target || target.status === newStatus) {
      return { ok: false };
    }

    const updatedMissions = missions.map((m) =>
      m.id === missionId ? { ...m, status: newStatus } : m
    );
    persistMissions(updatedMissions);

    if (target.assignedHeroIds.length > 0) {
      const movingToCompleted = newStatus === 'COMPLETED' && target.status !== 'COMPLETED';
      const reopeningFromCompleted = target.status === 'COMPLETED' && newStatus !== 'COMPLETED';

      if (movingToCompleted || reopeningFromCompleted) {
        const updatedHeroes = heroes.map((h) => {
          if (!target.assignedHeroIds.includes(h.id)) return h;

          const hasOtherActiveMission = updatedMissions.some(
            (m) =>
              m.id !== missionId &&
              m.status !== 'COMPLETED' &&
              m.assignedHeroIds.includes(h.id)
          );

          if (movingToCompleted) {
            return {
              ...h,
              availability: hasOtherActiveMission ? 'ON_MISSION' : 'AVAILABLE',
              completedMissions: h.completedMissions + 1,
            };
          }

          return {
            ...h,
            availability: 'ON_MISSION',
            completedMissions: Math.max(0, h.completedMissions - 1),
          };
        });
        setHeroes(updatedHeroes);
      }
    }

    return {
      ok: true,
      message: `${target.code} updated to ${newStatus}.`,
    };
  };

  const assignHeroToMission = (missionId, heroId) => {
    const mission = missions.find((m) => m.id === missionId);
    const hero = heroes.find((h) => h.id === heroId);
    if (!mission || !hero) {
      return { ok: false, error: 'Mission or hero not found.' };
    }
    if (mission.status === 'COMPLETED') {
      return { ok: false, error: 'Heroes cannot be assigned to completed missions.' };
    }
    if (mission.assignedHeroIds.includes(heroId)) {
      return { ok: false, error: `${hero.codename} is already assigned to this mission.` };
    }
    if (hero.status !== 'APPROVED') {
      return { ok: false, error: `${hero.codename} is not approved for deployment.` };
    }
    if (isHeroOnActiveMission(hero, missions)) {
      return {
        ok: false,
        error: `${hero.codename} is currently unavailable or already assigned to an active mission.`,
      };
    }

    const updatedMissions = missions.map((m) =>
      m.id === missionId
        ? {
            ...m,
            assignedHeroIds: [...m.assignedHeroIds, heroId],
            status: m.status === 'PENDING' ? 'ONGOING' : m.status,
          }
        : m
    );
    persistMissions(updatedMissions);
    setHeroes(heroes.map((h) => (h.id === heroId ? { ...h, availability: 'ON_MISSION' } : h)));

    return { ok: true, message: `${hero.codename} assigned to ${mission.code}.` };
  };

  const unassignHero = (missionId, heroId) => {
    const mission = missions.find((m) => m.id === missionId);
    const hero = heroes.find((h) => h.id === heroId);
    if (!mission || !hero) {
      return { ok: false, error: 'Mission or hero not found.' };
    }
    if (!mission.assignedHeroIds.includes(heroId)) {
      return { ok: false, error: `${hero.codename} is not assigned to this mission.` };
    }

    const updatedMissions = missions.map((m) => {
      if (m.id !== missionId) return m;
      const assignedHeroIds = m.assignedHeroIds.filter((id) => id !== heroId);
      return {
        ...m,
        assignedHeroIds,
        status:
          assignedHeroIds.length === 0 && m.status === 'ONGOING' ? 'PENDING' : m.status,
      };
    });
    persistMissions(updatedMissions);

    const stillOnActiveMission = updatedMissions.some(
      (m) => m.status !== 'COMPLETED' && m.assignedHeroIds.includes(heroId)
    );
    setHeroes(
      heroes.map((h) =>
        h.id === heroId
          ? { ...h, availability: stillOnActiveMission ? 'ON_MISSION' : 'AVAILABLE' }
          : h
      )
    );

    return { ok: true, message: `${hero.codename} recalled from ${mission.code}.` };
  };

  return (
    <MissionContext.Provider
      value={{
        missions,
        setMissions: persistMissions,
        createMission,
        updateMissionStatus,
        assignHeroToMission,
        unassignHero,
      }}
    >
      {children}
    </MissionContext.Provider>
  );
}

export function useMissions() {
  const ctx = useContext(MissionContext);
  if (!ctx) {
    throw new Error('useMissions() must be used inside <MissionProvider>');
  }
  return ctx;
}
