import { createContext, useContext, useState } from 'react';
import { INITIAL_MISSIONS } from '../data/mockData';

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
  const [missions, setMissions] = useState(() =>
    readStorage('baxter_missions', INITIAL_MISSIONS)
  );

  // Single helper so every mission change updates BOTH React state and localStorage
  const persistMissions = (updatedList) => {
    setMissions(updatedList);
    localStorage.setItem('baxter_missions', JSON.stringify(updatedList));
  };

  // Create a brand-new mission directive (always starts PENDING & unassigned)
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

    // Place the newly created mission at the very front of the queue
    persistMissions([newMission, ...missions]);
    return newMission;
  };

  return (
    <MissionContext.Provider
      value={{
        missions,
        setMissions: persistMissions,
        createMission,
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