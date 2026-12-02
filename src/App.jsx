import { useState } from 'react';
import { Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { Activity, BarChart3, Crosshair, Edit3, Shield, Users } from 'lucide-react';
import CommandLayout from './components/layout/CommandLayout';
import ProtectedRoute from './components/auth/ProtectedRoute';
import { AvailabilityBadge, PriorityBadge } from './components/ui/Badges';
import { useAuth } from './context/AuthContext';
import AuthPage from './pages/AuthPage';

// Navigation tabs for Director Nick Fury (ADMIN)
const ADMIN_NAV = [
  { id: 'dashboard', label: 'Command Center', icon: Activity },
  { id: 'missions', label: 'Mission Board', icon: Crosshair, badge: 2 },
  { id: 'roster', label: 'Hero Roster & Approvals', icon: Users },
  { id: 'analytics', label: 'Tactical Analytics', icon: BarChart3 },
];

// Navigation tabs for Approved Superheroes (HERO)
const HERO_NAV = [
  { id: 'hero-home', label: 'My Command HUD', icon: Shield },
  { id: 'hero-missions', label: 'Assigned Missions', icon: Crosshair },
  { id: 'hero-profile', label: 'Profile & Abilities', icon: Edit3 },
];

function AdminPortalShell() {
  const { user, heroes, logout } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('dashboard');

  const pendingCount = heroes.filter((h) => h.status === 'PENDING').length;

  // Dynamically attach live pending-approvals count badge onto the Roster tab
  const navWithCounts = ADMIN_NAV.map((item) =>
    item.id === 'roster' ? { ...item, badge: pendingCount } : item
  );

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <CommandLayout
      navItems={navWithCounts}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      user={user}
      onNewMission={() => alert('Mission Creation Modal arrives in Branch 4!')}
      onLogout={handleLogout}
    >
      <div className="p-6 rounded-2xl bg-[#0A1020]/90 border border-cyan-500/25 space-y-4">
        <span className="text-[11px] font-mono uppercase tracking-widest text-cyan-400">
          NICK FURY ADMIN PORTAL • ACTIVE TAB: {activeTab.toUpperCase()}
        </span>
        <h3 className="text-2xl font-extrabold text-white">
          Welcome, {user.name}
        </h3>
        <p className="text-sm text-slate-400 max-w-2xl">
          Role Guard verified (<code className="text-cyan-300">role === &quot;ADMIN&quot;</code>).
          You currently have <strong className="text-amber-400">{pendingCount}</strong> pending
          hero enlistment dossiers waiting in the queue for Branch 3!
        </p>
        <div className="pt-4 border-t border-slate-800 flex flex-wrap gap-2">
          <PriorityBadge priority="CRITICAL" />
          <PriorityBadge priority="HIGH" />
          <AvailabilityBadge availability="AVAILABLE" />
        </div>
      </div>
    </CommandLayout>
  );
}

function HeroPortalShell() {
  const { user, currentHeroProfile, logout } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('hero-home');

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <CommandLayout
      navItems={HERO_NAV}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      user={user}
      onLogout={handleLogout}
    >
      <div className="p-6 rounded-2xl bg-[#0A1020]/90 border border-cyan-500/25 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-[11px] font-mono uppercase tracking-widest text-cyan-400">
              SUPERHERO OPERATIVE PORTAL • ACTIVE TAB: {activeTab.toUpperCase()}
            </span>
            <h3 className="text-2xl font-extrabold text-white mt-1">
              Operative Link Active: {currentHeroProfile?.codename || user.name}
            </h3>
          </div>
          {currentHeroProfile && (
            <AvailabilityBadge availability={currentHeroProfile.availability} />
          )}
        </div>

        <p className="text-sm text-slate-400">
          {currentHeroProfile?.expertise || 'Cleared S.H.I.E.L.D. superhero operative.'}
        </p>

        {currentHeroProfile && (
          <div className="flex flex-wrap gap-1.5 pt-2">
            {currentHeroProfile.abilities.map((ab) => (
              <span
                key={ab}
                className="px-2.5 py-1 rounded-lg text-xs font-mono bg-cyan-500/10 text-cyan-300 border border-cyan-500/25"
              >
                {ab}
              </span>
            ))}
          </div>
        )}
      </div>
    </CommandLayout>
  );
}

export default function App() {
  const { user } = useAuth();

  return (
    <Routes>
      {/* If already logged in, visiting /login bounces straight to their portal */}
      <Route
        path="/login"
        element={
          user ? (
            <Navigate to={user.role === 'ADMIN' ? '/admin' : '/hero'} replace />
          ) : (
            <AuthPage />
          )
        }
      />

      {/* Nick Fury Admin Portal */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRole="ADMIN">
            <AdminPortalShell />
          </ProtectedRoute>
        }
      />

      {/* Superhero Operative Portal */}
      <Route
        path="/hero"
        element={
          <ProtectedRoute allowedRole="HERO">
            <HeroPortalShell />
          </ProtectedRoute>
        }
      />

      {/* Catch-all: redirect unknown URLs to /login */}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}
