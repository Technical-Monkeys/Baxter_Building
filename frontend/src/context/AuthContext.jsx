import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  approveHeroRequest,
  getApiError,
  getCurrentUser,
  getHeroProfile,
  getHeroes,
  loginRequest,
  logoutRequest,
  registerRequest,
  rejectHeroRequest,
  updateHeroRequest,
} from '../api/portal';

const AuthContext = createContext(null);

function createSession(account) {
  const hero = account.hero;
  const label = hero?.codename || account.name;
  return {
    id: account.id,
    role: account.role,
    heroId: hero?.id || null,
    name: account.role === 'ADMIN' ? account.name : `${label} (${account.name})`,
    initials: hero?.avatarInitials || account.name.split(/\s+/).map((part) => part[0]).join('').slice(0, 2),
    subtitle:
      account.role === 'ADMIN'
        ? 'Director • Command Access'
        : `Operative • Level ${hero?.clearanceLevel || 1}`,
  };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [heroes, setHeroes] = useState([]);
  const [currentHeroProfile, setCurrentHeroProfile] = useState(null);
  const [authError, setAuthError] = useState('');
  const [isLoading, setIsLoading] = useState(() => Boolean(localStorage.getItem('baxter_token')));

  useEffect(() => {
    let active = true;
    const token = localStorage.getItem('baxter_token');
    if (!token) {
      return () => {
        active = false;
      };
    }

    getCurrentUser()
      .then(async (account) => {
        if (!active) return;
        const accountHeroes = account.role === 'ADMIN' ? await getHeroes() : null;
        if (!active) return;
        setUser(createSession(account));
        setCurrentHeroProfile(account.hero || null);
        if (accountHeroes) setHeroes(accountHeroes);
      })
      .catch((error) => {
        if (!active) return;
        localStorage.removeItem('baxter_token');
        localStorage.removeItem('baxter_session');
        setUser(null);
        setCurrentHeroProfile(null);
        setHeroes([]);
        setAuthError(getApiError(error));
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const login = async (email, password) => {
    if (!email.trim() || !password.trim()) {
      return { ok: false, error: 'Please enter both your email and password.' };
    }
    try {
      const result = await loginRequest({ email: email.trim(), password });
      localStorage.setItem('baxter_token', result.token);
      const session = createSession(result.user);
      localStorage.setItem('baxter_session', JSON.stringify(session));
      setUser(session);
      setCurrentHeroProfile(result.user.hero || null);
      if (result.user.role === 'ADMIN') setHeroes(await getHeroes());
      setAuthError('');
      return { ok: true, role: result.user.role };
    } catch (error) {
      localStorage.removeItem('baxter_token');
      localStorage.removeItem('baxter_session');
      setUser(null);
      setCurrentHeroProfile(null);
      setHeroes([]);
      setAuthError('');
      return { ok: false, error: getApiError(error) };
    }
  };

  const registerHero = async ({ name, codename, email, password, expertise, abilities }) => {
    try {
      const result = await registerRequest({
        name: name.trim(),
        codename: codename.trim(),
        email: email.trim().toLowerCase(),
        password,
        expertise: expertise.trim(),
        abilities,
      });
      return { ok: true, hero: result.hero };
    } catch (error) {
      return { ok: false, error: getApiError(error) };
    }
  };

  const refreshHeroes = useCallback(async () => {
    const updatedHeroes = await getHeroes();
    setHeroes(updatedHeroes);
    return updatedHeroes;
  }, []);

  const refreshHeroProfile = useCallback(async () => {
    const updatedHero = await getHeroProfile();
    setCurrentHeroProfile(updatedHero);
    return updatedHero;
  }, []);

  const approveHero = async (heroId) => {
    const updatedHero = await approveHeroRequest(heroId);
    setHeroes((current) => [
      updatedHero,
      ...current.filter((hero) => hero.id !== heroId),
    ]);
  };

  const rejectHero = async (heroId) => {
    await rejectHeroRequest(heroId);
    setHeroes((current) => current.filter((hero) => hero.id !== heroId));
  };

  const updateHeroProfile = async (heroId, profile) => {
    if (!profile.abilities?.length) {
      return { ok: false, error: 'You must keep at least one combat or tactical ability.' };
    }
    try {
      const updatedHero = await updateHeroRequest(profile);
      setCurrentHeroProfile(updatedHero);
      setHeroes((current) =>
        current.map((hero) => (hero.id === heroId ? updatedHero : hero))
      );
      return {
        ok: true,
        message: 'Dossier synchronized with Baxter Building Command Database.',
      };
    } catch (error) {
      return { ok: false, error: getApiError(error) };
    }
  };

  const logout = async () => {
    try {
      await logoutRequest();
    } catch (error) {
      console.error('Backend logout failed:', getApiError(error));
    } finally {
      localStorage.removeItem('baxter_token');
      localStorage.removeItem('baxter_session');
      setUser(null);
      setHeroes([]);
      setCurrentHeroProfile(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        heroes,
        currentHeroProfile,
        isLoading,
        authError,
        login,
        registerHero,
        approveHero,
        rejectHero,
        refreshHeroes,
        refreshHeroProfile,
        updateHeroProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth() must be used inside <AuthProvider>');
  }
  return ctx;
}
