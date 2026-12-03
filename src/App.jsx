import { useState } from 'react';
import { Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { Activity, BarChart3, Crosshair, Edit3, Shield, Users } from 'lucide-react';
import CommandLayout from './components/layout/CommandLayout';
import ProtectedRoute from './components/auth/ProtectedRoute';
import AssignHeroModal from './components/missions/AssignHeroModal';
import CreateMissionModal from './components/missions/CreateMissionModal';
import { AvailabilityBadge } from './components/ui/Badges';
import { useAuth } from './context/AuthContext';
import { useMissions } from './context/MissionContext';
import AuthPage from './pages/AuthPage';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import MissionBoardPage from './pages/admin/MissionBoardPage';
import RosterAndApprovalsPage from './pages/admin/RosterAndApprovalsPage';

const ADMIN_NAV = [
  { id: 'dashboard', label: 'Command Center', icon: Activity },
  { id: 'missions', label: 'Mission Board', icon: Crosshair },
  { id: 'roster', label: 'Hero Roster & Approvals', icon: Users },
  { id: 'analytics', label: 'Tactical Analytics', icon: BarChart3 },
];

const HERO_NAV = [
  { id: 'hero-home', label: 'My Command HUD', icon: Shield },
  { id: 'hero-missions', label: 'Assigned Missions', icon: Crosshair },
  { id: 'hero-profile', label: 'Profile & Abilities', icon: Edit3 },
];

function AdminPortalShell() {
  const { user, heroes, logout } = useAuth();
  const { missions, createMission } = useMissions();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('dashboard');
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [lastCreatedCode, setLastCreatedCode] = useState(null);
  const [assignModalMissionId, setAssignModalMissionId] = useState(null);

  // Live badge counts for both Mission Board and Hero Roster tabs
  const pendingHeroesCount = heroes.filter((h) => h.status === 'PENDING').length;
  const pendingMissionsCount = missions.filter((m) => m.status === 'PENDING').length;

  const navWithCounts = ADMIN_NAV.map((item) => {
    if (item.id === 'roster') return { ...item, badge: pendingHeroesCount };
    if (item.id === 'missions') return { ...item, badge: pendingMissionsCount };
    return item;
  });

  const handleCreateMission = (formData) => {
    const created = createMission(formData);
    setLastCreatedCode(created.code);
    setActiveTab('dashboard');
    setAssignModalMissionId(created.id);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <>
      <CommandLayout
        navItems={navWithCounts}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        user={user}
        onNewMission={() => setCreateModalOpen(true)}
        onLogout={handleLogout}
      >
        {activeTab === 'dashboard' ? (
          <AdminDashboardPage
            onNavigate={setActiveTab}
            onOpenCreate={() => setCreateModalOpen(true)}
            onOpenAssign={setAssignModalMissionId}
            lastCreatedCode={lastCreatedCode}
          />
        ) : activeTab === 'missions' ? (
          <MissionBoardPage
            onOpenCreate={() => setCreateModalOpen(true)}
            onOpenAssign={setAssignModalMissionId}
          />
        ) : activeTab === 'roster' ? (
          <RosterAndApprovalsPage />
        ) : (
          <div className="p-6 rounded-2xl bg-[#0A1020]/90 border border-cyan-500/25 space-y-3">
            <span className="text-[11px] font-mono uppercase tracking-widest text-cyan-400">
              COMING NEXT • TAB: {activeTab.toUpperCase()}
            </span>
            <h3 className="text-xl font-extrabold text-white">
              {activeTab === 'missions'
                ? '3-Column Mission Board arrives in Branch 6!'
                : 'Recharts Tactical Analytics arrives in Branch 8!'}
            </h3>
            <p className="text-sm text-slate-400">
              You currently have <strong className="text-cyan-300">{missions.length}</strong> total
              missions stored in MissionContext.
            </p>
          </div>
        )}
      </CommandLayout>

      {/* Global Create Mission Modal (works from ANY Admin tab!) */}
      <CreateMissionModal
        isOpen={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        onCreate={handleCreateMission}
      />
      <AssignHeroModal
        missionId={assignModalMissionId}
        onClose={() => setAssignModalMissionId(null)}
      />
    </>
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

      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRole="ADMIN">
            <AdminPortalShell />
          </ProtectedRoute>
        }
      />

      <Route
        path="/hero"
        element={
          <ProtectedRoute allowedRole="HERO">
            <HeroPortalShell />
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}