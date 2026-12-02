import { createContext, useContext, useState } from 'react';
import { INITIAL_HEROES } from '../data/mockData';

// 1. Create the empty Context "broadcast channel"
const AuthContext = createContext(null);

// Helper: safely read saved JSON from localStorage without ever crashing
function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

// 2. Provider Component: wraps our whole app and shares auth data & functions
export function AuthProvider({ children }) {
  // Restore logged-in user if the browser was refreshed
  const [user, setUser] = useState(() => readStorage('baxter_session', null));
  const [heroes, setHeroes] = useState(() => readStorage('baxter_heroes', INITIAL_HEROES));

  // Save session helper (also stores a mock JWT token for our Branch 1 Axios client!)
  const saveSession = (sessionObj) => {
    setUser(sessionObj);
    localStorage.setItem('baxter_session', JSON.stringify(sessionObj));
    localStorage.setItem('baxter_token', `mock-jwt-${sessionObj.role.toLowerCase()}`);
  };

  // Email + Password Login
  const login = (email, password) => {
    const normalized = email.trim().toLowerCase();

    if (!normalized || !password.trim()) {
      return { ok: false, error: 'Please enter both your S.H.I.E.L.D. email and passkey.' };
    }

    // Admin Check (Director Nick Fury)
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

    // Superhero Check
    const foundHero = heroes.find((h) => h.email.toLowerCase() === normalized);
    if (!foundHero) {
      return {
        ok: false,
        error: 'No S.H.I.E.L.D. dossier found for that email. Try a Quick Access preset below.',
      };
    }

    // Block unapproved recruits (Process Flow Step 2 in your PDF!)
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

  // 1-Click Demo Login (super handy for testing & hackathon demos)
  const quickLogin = (target) => {
    if (target === 'ADMIN') {
      return login('fury@shield.gov', 'director-pass');
    }
    const hero = heroes.find((h) => h.id === target);
    if (!hero) return { ok: false, error: 'Demo hero not found.' };
    return login(hero.email, 'hero-pass');
  };

  // Register New Superhero (enters PENDING status for Nick Fury to approve in Branch 3)
  const registerHero = ({ name, codename, email, expertise, abilities }) => {
    const cleanEmail = email.trim().toLowerCase();
    const alreadyExists = heroes.some((h) => h.email.toLowerCase() === cleanEmail);

    if (alreadyExists) {
      return { ok: false, error: 'An operative with this email is already registered.' };
    }

    // Generate 2-letter initials (e.g. "Captain Marvel" -> "CM")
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

    const updatedHeroes = [newHero, ...heroes];
    setHeroes(updatedHeroes);
    localStorage.setItem('baxter_heroes', JSON.stringify(updatedHeroes));

    return { ok: true, hero: newHero };
  };

  // Terminate Session
  const logout = () => {
    setUser(null);
    localStorage.removeItem('baxter_session');
    localStorage.removeItem('baxter_token');
  };

  // Find the full hero profile object if a Hero is currently logged in
  const currentHeroProfile =
    user?.role === 'HERO' ? heroes.find((h) => h.id === user.heroId) || null : null;

  return (
    <AuthContext.Provider
      value={{
        user,
        heroes,
        setHeroes,
        currentHeroProfile,
        login,
        quickLogin,
        registerHero,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// 3. Custom Hook: makes reading auth super clean in any component
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth() must be used inside <AuthProvider>');
  }
  return ctx;
}
