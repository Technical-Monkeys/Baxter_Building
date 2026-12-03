import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  Search,
  UserCheck,
  XCircle,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { ALL_ABILITIES } from '../../data/abilities';
import { AvailabilityBadge } from '../../components/ui/Badges';
import HeroDossierModal from '../../components/roster/HeroDossierModal';
import { getApiError } from '../../api/portal';

export default function RosterAndApprovalsPage() {
  const { heroes, approveHero, rejectHero, refreshHeroes } = useAuth();

  // Derived lists: computed straight from AuthContext's master heroes array
  const approvedHeroes = heroes.filter((h) => h.status === 'APPROVED');
  const pendingHeroes = heroes.filter((h) => h.status === 'PENDING');

  // Default to the Approvals queue if recruits are waiting; otherwise Active Roster
  const [subTab, setSubTab] = useState(pendingHeroes.length > 0 ? 'APPROVALS' : 'ROSTER');

  // Search, Filter, Modal & Status Feedback State
  const [searchQuery, setSearchQuery] = useState('');
  const [abilityFilter, setAbilityFilter] = useState('ALL');
  const [selectedHeroId, setSelectedHeroId] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [syncError, setSyncError] = useState('');
  const selectedHero = heroes.find((hero) => hero.id === selectedHeroId) || null;

  useEffect(() => {
    let active = true;
    let syncing = false;
    const syncRoster = async () => {
      if (syncing) return;
      syncing = true;
      try {
        await refreshHeroes();
        if (active) setSyncError('');
      } catch (error) {
        console.error('Failed to refresh hero roster:', getApiError(error));
        if (active) setSyncError(getApiError(error));
      } finally {
        syncing = false;
      }
    };

    syncRoster();
    const intervalId = window.setInterval(syncRoster, 10_000);
    return () => {
      active = false;
      window.clearInterval(intervalId);
    };
  }, [refreshHeroes]);

  // Filter active roster using BOTH the search box AND the ability dropdown
  const filteredRoster = approvedHeroes.filter((hero) => {
    const query = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !query ||
      hero.codename.toLowerCase().includes(query) ||
      hero.name.toLowerCase().includes(query) ||
      hero.expertise.toLowerCase().includes(query);

    const matchesAbility =
      abilityFilter === 'ALL' || hero.abilities.includes(abilityFilter);

    return matchesSearch && matchesAbility;
  });

  const handleApprove = async (applicant) => {
    try {
      await approveHero(applicant.id);
      setFeedback({
        type: 'APPROVED',
        text: `${applicant.codename} (${applicant.name}) approved! They are now in the Active Roster and cleared to log into the Hero Portal.`,
      });
    } catch (error) {
      setFeedback({ type: 'REJECTED', text: error.message });
    }
  };

  const handleReject = async (applicant) => {
    try {
      await rejectHero(applicant.id);
      setFeedback({
        type: 'REJECTED',
        text: `${applicant.codename}'s enlistment application has been rejected and removed from the queue.`,
      });
    } catch (error) {
      setFeedback({ type: 'REJECTED', text: error.message });
    }
  };

  return (
    <div className="space-y-5">
      {syncError && (
        <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/35 text-xs text-red-300">
          Could not refresh the hero roster: {syncError}
        </div>
      )}
      {/* ACTION FEEDBACK BANNER */}
      {feedback && (
        <div
          className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 text-xs ${
            feedback.type === 'APPROVED'
              ? 'bg-emerald-500/10 border-emerald-500/35 text-emerald-300'
              : 'bg-red-500/10 border-red-500/35 text-red-300'
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.type === 'APPROVED' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
            ) : (
              <XCircle className="w-4 h-4 shrink-0 text-red-400" />
            )}
            <span>{feedback.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-[11px] font-mono uppercase underline underline-offset-2 shrink-0 cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* TOP TOOLBAR: SUB-TABS + SEARCH & ABILITY FILTER */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex p-1 rounded-xl bg-slate-900/90 border border-slate-800">
          <button
            type="button"
            onClick={() => setSubTab('ROSTER')}
            className={`px-4 py-2 rounded-lg text-xs font-mono uppercase transition-all cursor-pointer ${
              subTab === 'ROSTER'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-bold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Active Roster ({approvedHeroes.length})
          </button>

          <button
            type="button"
            onClick={() => setSubTab('APPROVALS')}
            className={`px-4 py-2 rounded-lg text-xs font-mono uppercase flex items-center gap-2 transition-all cursor-pointer ${
              subTab === 'APPROVALS'
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 font-bold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Pending Approvals
            {pendingHeroes.length > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-amber-500 text-slate-950 font-bold text-[10px]">
                {pendingHeroes.length}
              </span>
            )}
          </button>
        </div>

        {/* Show Search & Ability Filter ONLY on the Active Roster tab */}
        {subTab === 'ROSTER' && (
          <div className="flex flex-wrap items-center gap-2.5 flex-1 sm:flex-initial justify-end">
            <div className="relative flex-1 sm:w-64">
              <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search codename, name, expertise..."
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-900/90 border border-slate-700 text-xs text-white focus:border-cyan-400 focus:outline-none"
              />
            </div>

            <select
              value={abilityFilter}
              onChange={(e) => setAbilityFilter(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-900/90 border border-slate-700 text-xs text-slate-200 focus:border-cyan-400 focus:outline-none"
            >
              <option value="ALL">All Abilities</option>
              {ALL_ABILITIES.map((ability) => (
                <option key={ability} value={ability}>
                  {ability}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* TAB 1: PENDING ENLISTMENT APPROVAL QUEUE */}
      {subTab === 'APPROVALS' ? (
        pendingHeroes.length === 0 ? (
          <div className="p-12 rounded-2xl bg-[#0A1020]/90 border border-slate-800 text-center space-y-2">
            <UserCheck className="w-10 h-10 text-emerald-400 mx-auto" />
            <h3 className="text-base font-bold text-white">All Applications Processed</h3>
            <p className="text-xs text-slate-400 max-w-md mx-auto">
              No pending superhero dossiers await Director Nick Fury&apos;s authorization right now.
            </p>
            <button
              type="button"
              onClick={() => setSubTab('ROSTER')}
              className="mt-3 px-4 py-2 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-500/35 text-xs font-mono uppercase cursor-pointer"
            >
              View Active Roster →
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {pendingHeroes.map((applicant) => (
              <div
                key={applicant.id}
                className="p-5 rounded-2xl bg-gradient-to-br from-[#0B1224] to-[#090F1E] border border-amber-500/30 space-y-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-12 h-12 rounded-xl flex items-center justify-center font-bold text-base border border-white/15 shrink-0"
                      style={{
                        backgroundColor: `${applicant.accentColor}25`,
                        color: applicant.accentColor,
                      }}
                    >
                      {applicant.avatarInitials}
                    </div>
                    <div>
                      <span className="text-[10px] font-mono uppercase text-amber-400">
                        PENDING CLEARANCE REVIEW
                      </span>
                      <h4 className="text-base font-bold text-white">{applicant.codename}</h4>
                      <p className="text-xs text-slate-400">
                        {applicant.name} • {applicant.email}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 text-xs text-slate-300">
                  <span className="text-[10px] font-mono uppercase text-slate-500 block mb-1">
                    Declared Expertise
                  </span>
                  {applicant.expertise}
                </div>

                <div>
                  <span className="text-[10px] font-mono uppercase text-slate-500 block mb-1.5">
                    Submitted Abilities ({applicant.abilities.length})
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {applicant.abilities.map((ab) => (
                      <span
                        key={ab}
                        className="px-2.5 py-1 rounded-lg text-[11px] font-mono bg-cyan-500/10 text-cyan-300 border border-cyan-500/25"
                      >
                        {ab}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => handleApprove(applicant)}
                    className="py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" /> Approve Hero
                  </button>
                  <button
                    type="button"
                    onClick={() => handleReject(applicant)}
                    className="py-2.5 rounded-xl bg-red-500/15 hover:bg-red-500/25 text-red-400 border border-red-500/35 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <XCircle className="w-4 h-4" /> Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        )
      ) : (
        /* TAB 2: SEARCHABLE ACTIVE HERO ROSTER GRID */
        filteredRoster.length === 0 ? (
          <div className="p-10 rounded-2xl bg-[#0A1020]/90 border border-slate-800 text-center space-y-2">
            <p className="text-sm font-semibold text-white">No operatives matched your filter.</p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setAbilityFilter('ALL');
              }}
              className="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-cyan-300 text-xs font-mono cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredRoster.map((hero) => {
              const highLoad = hero.fatigue >= 80;

              return (
                <div
                  key={hero.id}
                  className={`p-5 rounded-2xl bg-[#0A1020]/90 border transition-all space-y-4 ${
                    highLoad
                      ? 'border-amber-500/45 shadow-[0_0_20px_rgba(245,158,11,0.08)]'
                      : 'border-slate-800 hover:border-cyan-500/35'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-11 h-11 rounded-xl flex items-center justify-center font-bold text-sm border border-white/10 shrink-0"
                        style={{
                          backgroundColor: `${hero.accentColor}25`,
                          color: hero.accentColor,
                        }}
                      >
                        {hero.avatarInitials}
                      </div>
                      <div className="min-w-0">
                        <h4 className="text-sm font-bold text-white truncate">{hero.codename}</h4>
                        <p className="text-xs text-slate-400 truncate">{hero.name}</p>
                      </div>
                    </div>
                    <AvailabilityBadge
                      availability={hero.availability}
                      recoveryStatus={hero.recoveryStatus}
                    />
                  </div>

                  <p className="text-xs text-slate-400 line-clamp-2">{hero.expertise}</p>

                  <div className="flex flex-wrap gap-1.5">
                    {hero.abilities.map((ab) => (
                      <span
                        key={ab}
                        className="px-2 py-0.5 rounded text-[10px] font-mono bg-slate-900 border border-slate-700/80 text-cyan-300"
                      >
                        {ab}
                      </span>
                    ))}
                  </div>

                  {/* Workload / Fatigue Monitoring Bar */}
                  <div className="space-y-1.5 pt-1">
                    <div className="flex items-center justify-between text-[11px] font-mono">
                      <span className="text-slate-400 flex items-center gap-1">
                        WORKLOAD INDEX
                        {highLoad && <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />}
                      </span>
                      <span className={highLoad ? 'text-amber-400 font-bold' : 'text-slate-300'}>
                        {hero.fatigue}%
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-900 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          hero.fatigue >= 80
                            ? 'bg-gradient-to-r from-amber-500 to-red-500'
                            : hero.fatigue >= 50
                            ? 'bg-cyan-400'
                            : 'bg-emerald-400'
                        }`}
                        style={{ width: `${hero.fatigue}%` }}
                      />
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
                    <span className="font-mono text-slate-400">
                      Clearance: <strong className="text-white">Lvl {hero.clearanceLevel}</strong> •
                      Ops: <strong className="text-emerald-400">{hero.completedMissions}</strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedHeroId(hero.id)}
                      className="text-cyan-400 hover:text-cyan-300 font-mono text-[11px] flex items-center gap-1 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" /> Dossier
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )
      )}

      {/* HERO DOSSIER POPUP MODAL */}
      <HeroDossierModal hero={selectedHero} onClose={() => setSelectedHeroId(null)} />
    </div>
  );
}