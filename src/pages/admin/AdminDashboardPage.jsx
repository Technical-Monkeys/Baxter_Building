import {
  AlertTriangle,
  Award,
  Clock,
  Crosshair,
  Flame,
  Plus,
  Shield,
  Sparkles,
  UserPlus,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useMissions } from '../../context/MissionContext';
import { PriorityBadge } from '../../components/ui/Badges';

export default function AdminDashboardPage({ onNavigate, onOpenCreate, lastCreatedCode }) {
  const { heroes } = useAuth();
  const { missions } = useMissions();

  // Derived KPI metrics: stay live whenever heroes or missions change!
  const approvedHeroes = heroes.filter((h) => h.status === 'APPROVED');
  const pendingHeroes = heroes.filter((h) => h.status === 'PENDING');
  const availableHeroes = approvedHeroes.filter((h) => h.availability === 'AVAILABLE');
  const fatiguedHeroes = approvedHeroes.filter((h) => h.fatigue >= 80);

  const pendingMissions = missions.filter((m) => m.status === 'PENDING');
  const ongoingMissions = missions.filter((m) => m.status === 'ONGOING');
  const completedMissions = missions.filter((m) => m.status === 'COMPLETED');
  const activeQueue = missions.filter((m) => m.status !== 'COMPLETED');

  const kpiCards = [
    {
      label: 'Active Operations',
      value: ongoingMissions.length,
      sub: `${pendingMissions.length} pending hero assignment`,
      icon: Crosshair,
      color: 'text-cyan-400',
      border: 'border-cyan-500/25',
      targetTab: 'missions',
    },
    {
      label: 'Cleared Heroes Ready',
      value: `${availableHeroes.length}/${approvedHeroes.length}`,
      sub: `${approvedHeroes.length - availableHeroes.length} deployed or standby`,
      icon: Shield,
      color: 'text-emerald-400',
      border: 'border-emerald-500/25',
      targetTab: 'roster',
    },
    {
      label: 'Pending Enlistments',
      value: pendingHeroes.length,
      sub: 'Awaiting Nick Fury approval',
      icon: UserPlus,
      color: 'text-amber-400',
      border: 'border-amber-500/25',
      targetTab: 'roster',
    },
    {
      label: 'Completed Missions',
      value: completedMissions.length,
      sub: 'Logged in Baxter archives',
      icon: Award,
      color: 'text-blue-400',
      border: 'border-blue-500/25',
      targetTab: 'missions',
    },
  ];

  return (
    <div className="space-y-6">
      {/* MISSION CREATED CONFIRMATION BANNER */}
      {lastCreatedCode && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/35 text-xs text-emerald-300 flex items-center justify-between gap-3">
          <span>
            Mission directive <strong className="font-mono text-white">{lastCreatedCode}</strong>{' '}
            logged to the Priority Operations Queue!
          </span>
          <span className="text-[10px] font-mono uppercase text-emerald-400">STATUS: PENDING</span>
        </div>
      )}

      {/* HIGH-WORKLOAD / FATIGUE ALERT BANNER */}
      {fatiguedHeroes.length > 0 && (
        <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/35 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-xs text-amber-200">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
            <span>
              <strong className="font-mono uppercase text-amber-300">Workload Alert:</strong>{' '}
              {fatiguedHeroes.map((h) => `${h.codename} (${h.fatigue}%)`).join(', ')} exceeded 80%
              operational load. Rest rotation advised.
            </span>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('roster')}
            className="text-[11px] font-mono uppercase text-amber-300 hover:text-amber-200 underline underline-offset-2 cursor-pointer"
          >
            Inspect Roster →
          </button>
        </div>
      )}

      {/* 4 TACTICAL KPI CARDS (clickable shortcuts into each Admin tab) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              type="button"
              key={card.label}
              onClick={() => onNavigate(card.targetTab)}
              className={`text-left p-5 rounded-2xl bg-[#0A1020]/90 border ${card.border} hover:bg-[#0D162B] hover:-translate-y-0.5 transition-all cursor-pointer`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                    {card.label}
                  </p>
                  <p className="text-3xl font-extrabold text-white mt-1.5">{card.value}</p>
                </div>
                <div
                  className={`p-2.5 rounded-xl bg-slate-900/90 border border-slate-800 ${card.color}`}
                >
                  <Icon className="w-5 h-5" />
                </div>
              </div>
              <p className="text-xs text-slate-400 mt-3">{card.sub}</p>
            </button>
          );
        })}
      </div>

      {/* PRIORITY OPERATIONS QUEUE */}
      <div className="rounded-2xl bg-[#0A1020]/90 border border-slate-800 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Flame className="w-4 h-4 text-red-400" />
              Priority Operations Queue ({activeQueue.length})
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              All pending and ongoing directives requiring S.H.I.E.L.D. superhero coverage.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenCreate}
            className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            New Mission
          </button>
        </div>

        <div className="space-y-3">
          {activeQueue.map((mission) => {
            const assignedHeroes = approvedHeroes.filter((h) =>
              mission.assignedHeroIds.includes(h.id)
            );

            return (
              <div
                key={mission.id}
                className="p-4 rounded-xl bg-slate-950/75 border border-slate-800/90 hover:border-cyan-500/35 transition-all flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="space-y-2 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-mono text-cyan-400">{mission.code}</span>
                    <PriorityBadge priority={mission.priority} />
                    <span
                      className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded ${
                        mission.status === 'PENDING'
                          ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                          : 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30'
                      }`}
                    >
                      {mission.status}
                    </span>
                  </div>

                  <div>
                    <h4 className="text-sm font-bold text-white">{mission.title}</h4>
                    <p className="text-xs text-slate-400 mt-0.5 line-clamp-2">
                      {mission.description}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] font-mono text-slate-400">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-slate-500" />
                      {mission.startDate} → {mission.deadline}
                    </span>
                    <span>Sector: {mission.sector}</span>
                  </div>

                  <div className="flex flex-wrap gap-1.5 pt-0.5">
                    {mission.requiredAbilities.map((ab) => (
                      <span
                        key={ab}
                        className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-300 border border-cyan-500/20"
                      >
                        {ab}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Assigned Operatives + Branch 5 Hook */}
                <div className="flex lg:flex-col items-center lg:items-end justify-between gap-2.5 shrink-0 pt-3 lg:pt-0 border-t lg:border-t-0 border-slate-800/80">
                  <div className="flex items-center gap-1.5">
                    {assignedHeroes.length > 0 ? (
                      assignedHeroes.map((hero) => (
                        <div
                          key={hero.id}
                          title={`${hero.codename} (${hero.name})`}
                          className="w-8 h-8 rounded-full flex items-center justify-center text-[11px] font-bold border-2 border-[#0A1020]"
                          style={{ backgroundColor: hero.accentColor, color: '#fff' }}
                        >
                          {hero.avatarInitials}
                        </div>
                      ))
                    ) : (
                      <span className="text-[11px] font-mono text-amber-400">Unassigned</span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      alert(`Best-Fit Hero Matching for ${mission.code} arrives next in Branch 5!`)
                    }
                    className="px-3 py-1.5 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-500/35 font-mono text-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    Best-Fit Match
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}