import { createContext, useContext, useState } from 'react';
import { INITIAL_HEROES } from '../data/mockData';

const AuthContext = createContext(null);

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => readStorage('baxter_session', null));
  const [heroes, setHeroes] = useState(() => readStorage('baxter_heroes', INITIAL_HEROES));

  // NEW IN BRANCH 3: Single helper so every hero update stays synced with localStorage
  const persistHeroes = (updatedList) => {
    setHeroes(updatedList);
    localStorage.setItem('baxter_heroes', JSON.stringify(updatedList));
  };

  const saveSession = (sessionObj) => {
    setUser(sessionObj);
    localStorage.setItem('baxter_session', JSON.stringify(sessionObj));
    localStorage.setItem('baxter_token', `mock-jwt-${sessionObj.role.toLowerCase()}`);
  };

  const login = (email, password) => {
    const normalized = email.trim().toLowerCase();

    if (!normalized || !password.trim()) {
      return { ok: false, error: 'Please enter both your S.H.I.E.L.D. email and passkey.' };
    }

    if (normalized === 'fury@shield.gov' || normalized.includes('admin')) {
      const adminSession = {
        role: 'ADMIN',
        name: 'Director Nick Fury',
        initials: 'NF',
        subtitle: 'Director • Level 10',
      };
      saveSession(adminSession);
      return { ok: true, role: 'ADMIN' };
    }

    const foundHero = heroes.find((h) => h.email.toLowerCase() === normalized);
    if (!foundHero) {
      return {
        ok: false,
        error: 'No S.H.I.E.L.D. dossier found for that email. Try a Quick Access preset below.',
      };
    }

    if (foundHero.status === 'PENDING') {
      return {
        ok: false,
        error: `Clearance Pending: ${foundHero.codename}'s registration is awaiting Director Nick Fury's approval.`,
      };
    }

    const heroSession = {
      role: 'HERO',
      heroId: foundHero.id,
      name: `${foundHero.codename} (${foundHero.name})`,
      initials: foundHero.avatarInitials,
      subtitle: `Operative • Level ${foundHero.clearanceLevel}`,
    };
    saveSession(heroSession);
    return { ok: true, role: 'HERO' };
  };

  const quickLogin = (target) => {
    if (target === 'ADMIN') {
      return login('fury@shield.gov', 'director-pass');
    }
    const hero = heroes.find((h) => h.id === target);
    if (!hero) return { ok: false, error: 'Demo hero not found.' };
    return login(hero.email, 'hero-pass');
  };

  const registerHero = ({ name, codename, email, expertise, abilities }) => {
    const cleanEmail = email.trim().toLowerCase();
    const alreadyExists = heroes.some((h) => h.email.toLowerCase() === cleanEmail);

    if (alreadyExists) {
      return { ok: false, error: 'An operative with this email is already registered.' };
    }

    const initials = codename
      .trim()
      .split(/\s+/)
      .map((word) => word[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();

    const newHero = {
      id: `h-${Date.now()}`,
      name: name.trim(),
      codename: codename.trim(),
      email: cleanEmail,
      avatarInitials: initials || 'HX',
      accentColor: '#06B6D4',
      abilities,
      expertise: expertise.trim() || 'General Tactical Operations',
      status: 'PENDING',
      availability: 'AVAILABLE',
      fatigue: 5,
      completedMissions: 0,
      clearanceLevel: 1,
      joinedAt: new Date().toISOString().slice(0, 10),
    };

    persistHeroes([newHero, ...heroes]);
    return { ok: true, hero: newHero };
  };

  // NEW IN BRANCH 3: Nick Fury approves a pending recruit -> unlocks their Hero Portal!
  const approveHero = (heroId) => {
    const updated = heroes.map((h) =>
      h.id === heroId ? { ...h, status: 'APPROVED', clearanceLevel: 5 } : h
    );
    persistHeroes(updated);
  };

  // NEW IN BRANCH 3: Nick Fury rejects a pending recruit -> removes dossier from queue
  const rejectHero = (heroId) => {
    const updated = heroes.filter((h) => h.id !== heroId);
    persistHeroes(updated);
  };

  // 7: Letting logged-in heroes update their own availability, expertise & abilities
  const updateHeroProfile = (heroId, { expertise, abilities, availability }) => {
    if (!abilities || abilities.length === 0) {
      return { ok: false, error: 'You must keep at least one combat or tactical ability.' };
    }

    const updated = heroes.map((h) =>
      h.id === heroId
        ? {
            ...h,
            expertise: expertise.trim() || h.expertise,
            abilities,
            availability,
            // Switching into STANDBY rest cools workload down (-15%)
            fatigue:
              availability === 'STANDBY' && h.availability !== 'STANDBY'
                ? Math.max(0, h.fatigue - 15)
                : h.fatigue,
          }
        : h
    );
    persistHeroes(updated);
    return {
      ok: true,
      message: 'Dossier synchronized with Baxter Building Command Database.',
    };
  };


  const logout = () => {
    setUser(null);
    localStorage.removeItem('baxter_session');
    localStorage.removeItem('baxter_token');
  };

  const currentHeroProfile =
    user?.role === 'HERO' ? heroes.find((h) => h.id === user.heroId) || null : null;

  return (
    <AuthContext.Provider
      value={{
        user,
        heroes,
        setHeroes: persistHeroes,
        currentHeroProfile,
        login,
        quickLogin,
        registerHero,
        approveHero,
        rejectHero,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth() must be used inside <AuthProvider>');
  }
  return ctx;
}