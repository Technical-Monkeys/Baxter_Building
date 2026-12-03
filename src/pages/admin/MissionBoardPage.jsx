import { Clock, Plus, Sparkles } from 'lucide-react';
import { PriorityBadge } from '../../components/ui/Badges';
import { useMissions } from '../../context/MissionContext';

const MISSION_STATUSES = [
  { id: 'PENDING', label: 'Pending', color: 'text-amber-300 border-amber-500/30' },
  { id: 'ONGOING', label: 'Ongoing', color: 'text-cyan-300 border-cyan-500/30' },
  { id: 'COMPLETED', label: 'Completed', color: 'text-emerald-300 border-emerald-500/30' },
];

export default function MissionBoardPage({ onOpenCreate, onOpenAssign }) {
  const { missions } = useMissions();

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold text-white uppercase tracking-wider">
            Mission Operations Board
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Track directives by operational status and assign matching heroes.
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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {MISSION_STATUSES.map((status) => {
          const statusMissions = missions.filter((mission) => mission.status === status.id);

          return (
            <section
              key={status.id}
              className="rounded-2xl bg-[#0A1020]/80 border border-slate-800 p-4 space-y-3"
            >
              <div className={`flex items-center justify-between border-b pb-3 ${status.color}`}>
                <h4 className="text-xs font-bold uppercase tracking-wider">{status.label}</h4>
                <span className="text-[11px] font-mono">{statusMissions.length}</span>
              </div>

              {statusMissions.length === 0 ? (
                <p className="py-6 text-center text-xs text-slate-500">No missions in this queue.</p>
              ) : (
                statusMissions.map((m) => (
                  <article
                    key={m.id}
                    className="rounded-xl bg-slate-950/75 border border-slate-800 p-4 space-y-3"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[10px] font-mono text-cyan-400">{m.code}</span>
                      <PriorityBadge priority={m.priority} />
                    </div>

                    <div>
                      <h5 className="text-sm font-bold text-white">{m.title}</h5>
                      <p className="text-xs text-slate-400 mt-1 line-clamp-3">{m.description}</p>
                    </div>

                    <div className="space-y-1 text-[11px] font-mono text-slate-400">
                      <span className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-slate-500" />
                        {m.startDate} → {m.deadline}
                      </span>
                      <span className="block">Sector: {m.sector}</span>
                      <span className="block">Assigned heroes: {m.assignedHeroIds.length}</span>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {m.requiredAbilities.map((ability) => (
                        <span
                          key={ability}
                          className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-300 border border-cyan-500/20"
                        >
                          {ability}
                        </span>
                      ))}
                    </div>

                    {m.status !== 'COMPLETED' && (
                      <button
                        type="button"
                        onClick={() => onOpenAssign(m.id)}
                        className="px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        Assign Hero
                      </button>
                    )}
                  </article>
                ))
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
