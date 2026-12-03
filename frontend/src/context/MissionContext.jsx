import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  createMissionRequest,
  getApiError,
  getMissions,
  setMissionAssignmentRequest,
  updateMissionStatusRequest,
} from '../api/portal';
import { useAuth } from './AuthContext';

const MissionContext = createContext(null);

export function MissionProvider({ children }) {
  const { user, refreshHeroes, refreshHeroProfile } = useAuth();
  const [storedMissions, setMissions] = useState([]);
  const [loadError, setLoadError] = useState('');
  const missions = user ? storedMissions : [];

  const reloadMissions = useCallback(async () => {
    if (!user) {
      return [];
    }
    const updatedMissions = await getMissions(user.role);
    setMissions(updatedMissions);
    setLoadError('');
    return updatedMissions;
  }, [user]);

  useEffect(() => {
    let active = true;
    if (!user) {
      return undefined;
    }
    getMissions(user.role)
      .then((loadedMissions) => {
        if (active) {
          setMissions(loadedMissions);
          setLoadError('');
        }
      })
      .catch((error) => {
        console.error('Failed to load missions:', getApiError(error));
        if (active) setLoadError(getApiError(error));
      });
    return () => {
      active = false;
    };
  }, [user]);

  const createMission = async (missionData) => {
    try {
      const mission = await createMissionRequest(missionData);
      await reloadMissions();
      return mission;
    } catch (error) {
      throw new Error(getApiError(error), { cause: error });
    }
  };

  const updateMissionStatus = async (missionId, newStatus) => {
    try {
      const mission = await updateMissionStatusRequest(missionId, newStatus, user.role);
      await reloadMissions();
      if (user.role === 'ADMIN') await refreshHeroes();
      else await refreshHeroProfile();
      return { ok: true, message: `${mission.code} updated to ${newStatus}.` };
    } catch (error) {
      return { ok: false, error: getApiError(error) };
    }
  };

  const assignHeroToMission = async (missionId, heroId) => {
    try {
      const mission = await setMissionAssignmentRequest(missionId, heroId, true);
      const [, updatedHeroes] = await Promise.all([reloadMissions(), refreshHeroes()]);
      const hero = updatedHeroes.find((entry) => entry.id === heroId);
      return {
        ok: true,
        message: `${hero?.codename || 'Hero'} assigned to ${mission.code}.`,
      };
    } catch (error) {
      return { ok: false, error: getApiError(error) };
    }
  };

  const unassignHero = async (missionId, heroId) => {
    try {
      const mission = await setMissionAssignmentRequest(missionId, heroId, false);
      await Promise.all([reloadMissions(), refreshHeroes()]);
      return { ok: true, message: `Hero recalled from ${mission.code}.` };
    } catch (error) {
      return { ok: false, error: getApiError(error) };
    }
  };

  return (
    <MissionContext.Provider
      value={{
        missions,
        loadError,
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

// eslint-disable-next-line react-refresh/only-export-components
export function useMissions() {
  const ctx = useContext(MissionContext);
  if (!ctx) {
    throw new Error('useMissions() must be used inside <MissionProvider>');
  }
  return ctx;
}
