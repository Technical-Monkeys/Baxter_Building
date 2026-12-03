import { useState } from 'react';
import { LogOut, Menu, Plus, X } from 'lucide-react';
import ShieldEmblem from '../ui/ShieldEmblem';

export default function CommandLayout({
  navItems,
  activeTab,
  onTabChange,
  user = {
    name: 'Director Nick Fury',
    role: 'ADMIN',
    initials: 'NF',
    subtitle: 'Director • Level 10',
  },
  onNewMission,
  onLogout,
  children,
}) {
  // React State: remembers if the mobile slide-out menu is open (true) or closed (false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Find the active navigation item so we can show its label in the top bar
  const activeNav = navItems.find((item) => item.id === activeTab);

  return (
    <div className="min-h-screen bg-[#050811] text-slate-100 flex flex-col lg:flex-row relative selection:bg-cyan-500/30">
      {/* Subtle Tactical Grid locked behind the entire page */}
      <div className="fixed inset-0 pointer-events-none opacity-15 tactical-grid" />

      {/* ================================================================
          1. DESKTOP SIDEBAR (Hidden on phones; fixed 288px wide on desktop)
         ================================================================ */}
      <aside className="hidden lg:flex lg:w-72 lg:flex-col lg:fixed lg:inset-y-0 bg-[#080D1A]/95 backdrop-blur-xl border-r border-cyan-500/15 z-30">
        {/* Brand Header */}
        <div className="p-5 border-b border-cyan-500/15 flex items-center gap-3">
          <ShieldEmblem className="w-10 h-10 shrink-0" />
          <div className="min-w-0">
            <h1 className="text-sm font-bold tracking-wider text-white uppercase truncate">
              Baxter Building
            </h1>
            <p className="text-[11px] font-mono text-cyan-400 tracking-widest uppercase">
              Fantastic Force OS
            </p>
          </div>
        </div>

        {/* User Identity Card */}
        <div className="p-4">
          <div className="p-3.5 rounded-xl bg-gradient-to-br from-slate-900/90 to-[#0C162B] border border-cyan-500/20 flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-slate-900 border border-cyan-400/40 flex items-center justify-center font-bold text-sm text-cyan-400 shrink-0">
              {user.initials}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-white truncate">{user.name}</p>
              <p className="text-[10px] font-mono uppercase tracking-wider text-cyan-400">
                {user.subtitle}
              </p>
            </div>
          </div>
        </div>

        {/* Navigation Links via .map() */}
        <nav className="flex-1 px-3 space-y-1.5 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;

            return (
              <button
                key={item.id}
                onClick={() => onTabChange(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                  isActive
                    ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/35 shadow-[0_0_20px_rgba(6,182,212,0.12)]'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50 border border-transparent'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-cyan-400' : 'text-slate-400'}`} />
                  {item.label}
                </span>

                {item.badge > 0 && (
                  <span className="px-2 py-0.5 text-[10px] font-mono font-bold rounded-full bg-cyan-500/20 text-cyan-300">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-cyan-500/15 space-y-3">
          <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-slate-900/80 border border-slate-800 text-[11px] font-mono">
            <span className="flex items-center gap-2 text-emerald-400">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              SYSTEMS: ONLINE
            </span>
            <span className="text-slate-500">v1.0</span>
          </div>

          {onLogout && (
            <button
              onClick={onLogout}
              className="w-full flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/25 text-xs font-mono uppercase tracking-wider transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              Terminate Session
            </button>
          )}
        </div>
      </aside>

      {/* ================================================================
          2. MOBILE DRAWER (Only appears when mobileMenuOpen === true)
         ================================================================ */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          {/* Dark clickable backdrop to close the menu */}
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />

          <div className="relative w-72 max-w-[85vw] bg-[#080D1A] border-r border-cyan-500/20 flex flex-col z-10 p-4">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <ShieldEmblem className="w-8 h-8" />
                <span className="font-bold text-sm tracking-wider uppercase">Baxter OS</span>
              </div>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 text-slate-400 hover:text-white cursor-pointer"
                aria-label="Close menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav className="flex-1 py-4 space-y-1.5">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;

                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      onTabChange(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-medium cursor-pointer ${
                      isActive
                        ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/35'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </button>
                );
              })}
            </nav>
          </div>
        </div>
      )}

      {/* ================================================================
          3. MAIN CONTENT AREA (Offset 288px right on desktop via lg:pl-72)
         ================================================================ */}
      <div className="flex-1 lg:pl-72 flex flex-col min-h-screen relative z-10">
        <header className="sticky top-0 z-20 bg-[#050811]/85 backdrop-blur-xl border-b border-cyan-500/15 px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-white cursor-pointer"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="min-w-0">
              <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-cyan-400 block">
                {user.role === 'ADMIN' ? 'S.H.I.E.L.D. ADMIN OVERWATCH' : 'OPERATIVE FIELD LINK'}
              </span>
              <h2 className="text-base sm:text-lg font-extrabold text-white truncate">
                {activeNav?.label || 'Command Center'}
              </h2>
            </div>
          </div>

          {user.role === 'ADMIN' && onNewMission && (
            <button
              onClick={onNewMission}
              className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 shadow-[0_0_18px_rgba(6,182,212,0.25)] cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">New Mission</span>
            </button>
          )}
        </header>

        {/* Whatever JSX we wrap inside <CommandLayout>...</CommandLayout> renders here */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1600px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}