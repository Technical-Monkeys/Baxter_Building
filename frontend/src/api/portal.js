import api from './axios';

export const getCurrentUser = async () => (await api.get('/users/me')).data.user;
export const getHeroProfile = async () => (await api.get('/hero/profile')).data.hero;
export const loginRequest = async (credentials) => (await api.post('/users/login', credentials)).data;
export const registerRequest = async (application) =>
  (await api.post('/users/register', application)).data;
export const logoutRequest = async () => api.post('/users/logout');

export const getHeroes = async () => (await api.get('/admin/func/heroes')).data.heroes;
export const approveHeroRequest = async (heroId) =>
  (await api.patch(`/admin/func/heroes/${heroId}/approve`)).data.hero;
export const rejectHeroRequest = async (heroId) =>
  (await api.delete(`/admin/func/heroes/${heroId}`)).data;
export const updateHeroRequest = async (profile) =>
  (await api.patch('/hero/profile', profile)).data.hero;

export const getMissions = async (role) => {
  const path = role === 'ADMIN' ? '/admin/func/missions' : '/hero/missions';
  return (await api.get(path)).data.missions;
};

export const createMissionRequest = async (mission) =>
  (await api.post('/admin/func/missions', mission)).data.mission;
export const updateMissionStatusRequest = async (missionId, status, role) => {
  const base = role === 'ADMIN' ? '/admin/func/missions' : '/hero/missions';
  return (await api.patch(`${base}/${missionId}/status`, { status })).data.mission;
};
export const setMissionAssignmentRequest = async (missionId, heroId, assigned) =>
  (await api.patch(`/admin/func/missions/${missionId}/assignment`, { heroId, assigned })).data
    .mission;

export function getApiError(error) {
  return error.response?.data?.message || error.message || 'The request could not be completed.';
}
