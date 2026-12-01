import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Cpu,
  Lock,
  Sparkles,
  UserPlus,
} from 'lucide-react';
import ShieldEmblem from '../components/ui/ShieldEmblem';
import { useAuth } from '../context/AuthContext';
import { ALL_ABILITIES } from '../data/mockData';

export default function AuthPage() {
  const navigate = useNavigate();
  const { login, quickLogin, registerHero } = useAuth();

  // Switch between 'LOGIN' and 'REGISTER' tabs
  const [mode, setMode] = useState('LOGIN');
  const [error, setError] = useState('');

  // Login Form State (Controlled Inputs)
  const [email, setEmail] = useState('fury@shield.gov');
  const [password, setPassword] = useState('shield-level-10');

  // Hero Enlistment (Registration) Form State
  const [regName, setRegName] = useState('');
  const [regCodename, setRegCodename] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regExpertise, setRegExpertise] = useState('');
  const [regAbilities, setRegAbilities] = useState(['Flight', 'Energy Blasts']);
  const [registeredHero, setRegisteredHero] = useState(null);

  // Add or remove an ability chip when clicked
  const toggleAbility = (ability) => {
    setRegAbilities((prev) =>
      prev.includes(ability)
        ? prev.filter((item) => item !== ability)
        : [...prev, ability]
    );
  };

  // Handle Login Form Submit
  const handleLoginSubmit = (e) => {
    e.preventDefault(); // Stops the browser from refreshing the page!
    setError('');

    const result = login(email, password);
    if (!result.ok) {
      setError(result.error);
      return;
    }

    navigate(result.role === 'ADMIN' ? '/admin' : '/hero');
  };

  // Handle 1-Click Demo Portal Buttons
  const handleQuickAccess = (target) => {
    setError('');
    const result = quickLogin(target);
    if (result.ok) {
      navigate(result.role === 'ADMIN' ? '/admin' : '/hero');
    }
  };

  // Handle Hero Registration Form Submit
  const handleRegisterSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!regName.trim() || !regCodename.trim() || !regEmail.trim() || !regPassword.trim()) {
      setError('Please complete all required identity fields.');
      return;
    }
    if (regAbilities.length === 0) {
      setError('Select at least one combat or tactical ability.');
      return;
    }

    const result = registerHero({
      name: regName,
      codename: regCodename,
      email: regEmail,
      expertise: regExpertise,
      abilities: regAbilities,
    });

    if (!result.ok) {
      setError(result.error);
      return;
    }

    // Show confirmation screen and reset inputs
    setRegisteredHero(result.hero);
    setRegName('');
    setRegCodename('');
    setRegEmail('');
    setRegPassword('');
    setRegExpertise('');
  };

  return (
    <div className="min-h-screen bg-[#050811] text-slate-100 relative overflow-x-hidden flex items-center justify-center p-4 sm:p-6 selection:bg-cyan-500/30">
      {/* Background HUD Grid + Ambient Neon Glows */}
      <div className="fixed inset-0 pointer-events-none opacity-20 tactical-grid" />
      <div className="fixed -top-40 -left-40 w-96 h-96 bg-cyan-500/15 rounded-full blur-3xl pointer-events-none" />
      <div className="fixed -bottom-40 -right-40 w-96 h-96 bg-blue-600/15 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch relative z-10">
        {/* ============================================================
            LEFT PANEL: S.H.I.E.L.D. / BAXTER BUILDING BRIEFING
           ============================================================ */}
        <div className="lg:col-span-5 rounded-2xl bg-gradient-to-br from-[#0A1326]/95 via-[#080E1E]/95 to-[#060913]/95 backdrop-blur-xl border border-cyan-500/25 p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-3 mb-6">
              <ShieldEmblem className="w-12 h-12" />
              <div>
                <span className="text-[10px] font-mono tracking-[0.25em] text-cyan-400 uppercase block">
                  S.H.I.E.L.D. Tactical Network
                </span>
                <h1 className="text-xl font-extrabold tracking-tight text-white">
                  BAXTER BUILDING
                </h1>
              </div>
            </div>

            <h2 className="text-2xl sm:text-3xl font-extrabold text-white leading-tight">
              Fantastic Force{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500">
                Mission Command
              </span>
            </h2>
            <p className="text-sm text-slate-400 mt-3 leading-relaxed">
              Centralized superhero deployment, automated ability-matching intelligence,
              double-booking conflict prevention, and workload analytics.
            </p>

            <div className="mt-6 space-y-3">
              {[
                { icon: Lock, text: 'Role-Guarded Admin (Nick Fury) & Hero Portals' },
                { icon: UserPlus, text: 'Superhero Enlistment & Director Clearance Queue' },
                { icon: Cpu, text: 'Automated Best-Fit Hero Suitability Engine' },
                { icon: Activity, text: 'Conflict Detection & Workload Monitoring' },
              ].map((feat, idx) => {
                const Icon = feat.icon;
                return (
                  <div key={idx} className="flex items-center gap-3 text-xs text-slate-300">
                    <div className="w-7 h-7 rounded-lg bg-cyan-500/10 border border-cyan-500/25 flex items-center justify-center text-cyan-400 shrink-0">
                      <Icon className="w-3.5 h-3.5" />
                    </div>
                    <span>{feat.text}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-8 pt-5 border-t border-slate-800/80 flex items-center justify-between text-[11px] font-mono text-slate-500">
            <span>DEV OR DIE 2026</span>
            <span className="text-cyan-400">TECHNICAL MONKEYS</span>
          </div>
        </div>

        {/* ============================================================
            RIGHT PANEL: LOGIN / HERO ENLISTMENT FORM
           ============================================================ */}
        <div className="lg:col-span-7 rounded-2xl bg-[#090F1E]/95 backdrop-blur-xl border border-slate-800 p-6 sm:p-8 flex flex-col justify-between">
          <div>
            {/* Mode Switcher Tabs */}
            <div className="flex p-1 rounded-xl bg-slate-900/90 border border-slate-800 mb-6">
              <button
                type="button"
                onClick={() => {
                  setMode('LOGIN');
                  setError('');
                  setRegisteredHero(null);
                }}
                className={`flex-1 py-2.5 text-xs font-mono uppercase tracking-wider rounded-lg transition-all cursor-pointer ${
                  mode === 'LOGIN'
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-bold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Tactical Login
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('REGISTER');
                  setError('');
                }}
                className={`flex-1 py-2.5 text-xs font-mono uppercase tracking-wider rounded-lg transition-all cursor-pointer ${
                  mode === 'REGISTER'
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-bold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Hero Enlistment
              </button>
            </div>

            {/* Error Alert Box */}
            {error && (
              <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/35 text-xs text-red-300 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 text-red-400" />
                <span>{error}</span>
              </div>
            )}

            {/* VIEW 1: LOGIN FORM */}
            {mode === 'LOGIN' ? (
              <div className="space-y-5">
                <form onSubmit={handleLoginSubmit} className="space-y-4">
                  <div>
                    <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1.5">
                      Operative Email / S.H.I.E.L.D. ID
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="fury@shield.gov"
                      className="w-full px-4 py-3 rounded-xl bg-slate-950/80 border border-slate-700/80 focus:border-cyan-400 focus:outline-none text-sm text-white font-mono"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1.5">
                      Biometric Passkey
                    </label>
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-slate-950/80 border border-slate-700/80 focus:border-cyan-400 focus:outline-none text-sm text-white font-mono"
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold text-sm uppercase tracking-wider shadow-[0_0_24px_rgba(6,182,212,0.3)] transition-all cursor-pointer"
                  >
                    Authenticate Clearance
                  </button>
                </form>

                {/* Instant 1-Click Demo Access */}
                <div className="pt-5 border-t border-slate-800/80">
                  <p className="text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-2">
                    <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                    Quick Access Presets (Test Both Role Portals)
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <button
                      type="button"
                      onClick={() => handleQuickAccess('ADMIN')}
                      className="p-3 rounded-xl bg-slate-900/90 hover:bg-cyan-500/15 border border-cyan-500/30 text-left transition-all cursor-pointer"
                    >
                      <span className="text-[10px] font-mono text-cyan-400 block">ADMIN PORTAL</span>
                      <span className="text-xs font-bold text-white">Nick Fury</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleQuickAccess('h-1')}
                      className="p-3 rounded-xl bg-slate-900/90 hover:bg-red-500/15 border border-slate-700 hover:border-red-500/40 text-left transition-all cursor-pointer"
                    >
                      <span className="text-[10px] font-mono text-red-400 block">HERO PORTAL</span>
                      <span className="text-xs font-bold text-white">Iron Man</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleQuickAccess('h-4')}
                      className="p-3 rounded-xl bg-slate-900/90 hover:bg-amber-500/15 border border-slate-700 hover:border-amber-500/40 text-left transition-all cursor-pointer"
                    >
                      <span className="text-[10px] font-mono text-amber-400 block">HERO PORTAL</span>
                      <span className="text-xs font-bold text-white">Spider-Man</span>
                    </button>
                  </div>
                </div>
              </div>
            ) : registeredHero ? (
              /* VIEW 2A: REGISTRATION CONFIRMATION SCREEN */
              <div className="py-6 text-center space-y-4">
                <div className="w-14 h-14 rounded-2xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-400 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="text-lg font-bold text-white">Enlistment Dossier Transmitted!</h3>
                <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
                  <strong className="text-cyan-300">{registeredHero.codename}</strong> (
                  {registeredHero.email}) has been saved with status{' '}
                  <span className="font-mono text-amber-400">PENDING</span>. Director Nick Fury
                  must approve this dossier before field login is unlocked.
                </p>
                <div className="flex flex-wrap justify-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setMode('LOGIN');
                      setEmail(registeredHero.email);
                      setRegisteredHero(null);
                    }}
                    className="px-4 py-2.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-500/35 font-mono text-xs cursor-pointer"
                  >
                    Test Pending Login Guard
                  </button>
                  <button
                    type="button"
                    onClick={() => setRegisteredHero(null)}
                    className="px-4 py-2.5 rounded-xl bg-slate-800 text-slate-200 text-xs font-mono cursor-pointer"
                  >
                    Register Another Hero
                  </button>
                </div>
              </div>
            ) : (
              /* VIEW 2B: HERO ENLISTMENT FORM */
              <form onSubmit={handleRegisterSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-mono uppercase text-slate-400 mb-1">
                      Civilian Name *
                    </label>
                    <input
                      type="text"
                      value={regName}
                      onChange={(e) => setRegName(e.target.value)}
                      placeholder="e.g., Carol Danvers"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/80 border border-slate-700 focus:border-cyan-400 focus:outline-none text-sm text-white"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-mono uppercase text-slate-400 mb-1">
                      Hero Codename *
                    </label>
                    <input
                      type="text"
                      value={regCodename}
                      onChange={(e) => setRegCodename(e.target.value)}
                      placeholder="e.g., Captain Marvel"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/80 border border-slate-700 focus:border-cyan-400 focus:outline-none text-sm text-white"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-mono uppercase text-slate-400 mb-1">
                      Secure Email *
                    </label>
                    <input
                      type="email"
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      placeholder="danvers@shield.gov"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/80 border border-slate-700 focus:border-cyan-400 focus:outline-none text-sm text-white"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-mono uppercase text-slate-400 mb-1">
                      Create Passkey *
                    </label>
                    <input
                      type="password"
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      placeholder="Minimum 6 characters"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/80 border border-slate-700 focus:border-cyan-400 focus:outline-none text-sm text-white"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-mono uppercase text-slate-400 mb-1">
                    Area of Expertise
                  </label>
                  <input
                    type="text"
                    value={regExpertise}
                    onChange={(e) => setRegExpertise(e.target.value)}
                    placeholder="e.g., Deep Space Interception & Tactical Recon"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/80 border border-slate-700 focus:border-cyan-400 focus:outline-none text-sm text-white"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono uppercase text-slate-400 mb-1.5">
                    Select Abilities ({regAbilities.length} selected)
                  </label>
                  <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto p-2 rounded-xl bg-slate-950/70 border border-slate-800">
                    {ALL_ABILITIES.map((ability) => {
                      const selected = regAbilities.includes(ability);
                      return (
                        <button
                          type="button"
                          key={ability}
                          onClick={() => toggleAbility(ability)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-mono transition-all cursor-pointer ${
                            selected
                              ? 'bg-cyan-500/25 text-cyan-300 border border-cyan-400/50'
                              : 'bg-slate-900 text-slate-400 border border-slate-800 hover:border-slate-600'
                          }`}
                        >
                          {selected ? '✓ ' : '+ '}
                          {ability}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold text-xs uppercase tracking-wider cursor-pointer"
                >
                  Submit Dossier for Nick Fury Approval
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

