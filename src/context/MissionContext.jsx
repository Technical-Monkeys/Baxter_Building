import { createContext, useContext, useState } from 'react';
import { INITIAL_MISSIONS } from '../data/mockData';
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

  return (
    <MissionContext.Provider
      value={{
        missions,
        setMissions: persistMissions,
        createMission,
        updateMissionStatus,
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
