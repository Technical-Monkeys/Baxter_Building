import { useState } from 'react';
import { Activity, BarChart3, Crosshair, Users } from 'lucide-react';
import CommandLayout from './components/layout/CommandLayout';
import { AvailabilityBadge, PriorityBadge } from './components/ui/Badges';

// Core Admin navigation tabs (Features 1–7)
const ADMIN_NAV = [
  { id: 'dashboard', label: 'Command Center', icon: Activity },
  { id: 'missions', label: 'Mission Board', icon: Crosshair, badge: 2 },
  { id: 'roster', label: 'Hero Roster & Approvals', icon: Users, badge: 2 },
  { id: 'analytics', label: 'Tactical Analytics', icon: BarChart3 },
];

export default function App() {
  // App owns which tab is currently open, and passes it down to CommandLayout
  const [activeTab, setActiveTab] = useState('dashboard');

  return (
    <CommandLayout
      navItems={ADMIN_NAV}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      onNewMission={() => alert('Mission Creation Modal arrives in Branch 4!')}
      onLogout={() => alert('Login & Role Guards arrive in Branch 2!')}
    >
      {/* Everything inside here becomes the "children" prop of CommandLayout! */}
      <div className="space-y-6">
        <div className="p-6 rounded-2xl bg-[#0A1020]/90 border border-cyan-500/25">
          <span className="text-[11px] font-mono uppercase tracking-widest text-cyan-400">
            BRANCH 1 ONLINE • ACTIVE VIEW: {activeTab.toUpperCase()}
          </span>
          <h3 className="text-2xl font-extrabold text-white mt-1">
            Welcome to Baxter Building Command OS
          </h3>
          <p className="text-sm text-slate-400 mt-2 max-w-2xl">
            Your Vite + React + Tailwind v4 foundation and dark S.H.I.E.L.D. layout shell are
            live! Try clicking the 4 sidebar links or shrinking your browser window to test the
            mobile slide-out menu.
          </p>

          {/* Reusable Badges Preview */}
          <div className="mt-5 pt-5 border-t border-slate-800 flex flex-wrap items-center gap-3">
            <PriorityBadge priority="CRITICAL" />
            <PriorityBadge priority="HIGH" />
            <PriorityBadge priority="MEDIUM" />
            <PriorityBadge priority="LOW" />
            <AvailabilityBadge availability="AVAILABLE" />
            <AvailabilityBadge availability="ON_MISSION" />
            <AvailabilityBadge availability="STANDBY" />
          </div>
        </div>
      </div>
    </CommandLayout>
  );
}
