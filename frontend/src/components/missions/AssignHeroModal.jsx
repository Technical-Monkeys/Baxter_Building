import { useMemo, useState } from 'react';
import { CheckCircle2, ShieldAlert, Sparkles, UserCheck, X } from 'lucide-react';
import { PriorityBadge } from '../ui/Badges';
import { useAuth } from '../../context/AuthContext';
import { useMissions } from '../../context/MissionContext';
import { getEligibleMatchingHeroes } from '../../utils/matchingEngine';

export default function AssignHeroModal({ missionId, onClose }) {
  const { heroes } = useAuth();
  const { missions, assignHeroToMission, unassignHero } = useMissions();
  const [feedback, setFeedback] = useState(null);

  const mission = missions.find((m) => m.id === missionId) || null;

  // Heroes already assigned to THIS mission (so Admin can see & recall them)
  const assignedToThisMission = useMemo(() => {
    if (!mission) return [];
    return heroes.filter((h) => mission.assignedHeroIds.includes(h.id));
  }, [heroes, mission]);

  // ONLY available heroes who match the mission's required abilities (busy heroes excluded!)
  const eligibleCandidates = useMemo(() => {
    if (!mission) return [];
    return getEligibleMatchingHeroes(heroes, mission, missions);
  }, [heroes, mission, missions]);

  if (!mission) return null;

  const handleAssign = async (heroId) => {
    const res = await assignHeroToMission(mission.id, heroId);
    setFeedback({
      type: res.ok ? 'OK' : 'ERROR',
      text: res.ok ? res.message : res.error,
    });
  };

  const handleUnassign = async (heroId) => {
    const res = await unassignHero(mission.id, heroId);
    setFeedback({
      type: res.ok ? 'OK' : 'ERROR',
      text: res.ok ? res.message : res.error,
    });
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl rounded-2xl bg-[#0A1020] border border-cyan-500/35 shadow-[0_0_45px_rgba(6,182,212,0.18)] overflow-hidden flex flex-col max-h-[88vh]"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-mono text-cyan-400">{mission.code}</span>
              <PriorityBadge priority={mission.priority} />
              <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                {mission.status}
              </span>
            </div>
            <h3 className="text-base font-bold text-white mt-1 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-cyan-400 shrink-0" />
              Available Matching Heroes — {mission.title}
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Showing only currently available heroes who match this mission&apos;s required abilities.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Required Criteria Bar */}
        <div className="px-6 py-3 bg-slate-950/75 border-b border-slate-800 flex flex-wrap items-center gap-2 text-xs">
          <span className="font-mono text-[10px] uppercase text-slate-400">
            Required Criteria:
          </span>
          {mission.requiredAbilities.map((ab) => (
            <span
              key={ab}
              className="px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 font-mono text-[11px]"
            >
              {ab}
            </span>
          ))}
        </div>

        {/* Feedback Banner */}
        {feedback && (
          <div
            className={`mx-5 mt-4 p-3 rounded-xl border text-xs flex items-center gap-2 ${
              feedback.type === 'ERROR'
                ? 'bg-red-500/10 border-red-500/35 text-red-300'
                : 'bg-emerald-500/10 border-emerald-500/35 text-emerald-300'
            }`}
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{feedback.text}</span>
          </div>
        )}

        {/* Modal Body */}
        <div className="p-5 overflow-y-auto space-y-5 flex-1">
          {/* Currently Assigned to This Mission */}
          {assignedToThisMission.length > 0 && (
            <div className="space-y-2">
              <p className="text-[11px] font-mono uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                <UserCheck className="w-3.5 h-3.5" />
                Currently Assigned to {mission.code} ({assignedToThisMission.length})
              </p>
              <div className="flex flex-wrap gap-2">
                {assignedToThisMission.map((hero) => (
                  <div
                    key={hero.id}
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/35 text-xs text-white"
                  >
                    <span className="font-semibold">{hero.codename}</span>
                    <button
                      type="button"
                      onClick={() => handleUnassign(hero.id)}
                      className="text-[11px] font-mono text-red-400 hover:text-red-300 underline cursor-pointer"
                    >
                      Recall
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Available & Matching Hero Candidates */}
          <div className="space-y-3">
            <p className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
              Available &amp; Matching Candidates ({eligibleCandidates.length})
            </p>

            {eligibleCandidates.length === 0 ? (
              <div className="p-8 rounded-xl bg-slate-950/70 border border-slate-800 text-center space-y-2">
                <ShieldAlert className="w-8 h-8 text-amber-400 mx-auto" />
                <p className="text-sm font-bold text-white">
                  No Available Matching Heroes Right Now
                </p>
                <p className="text-xs text-slate-400 max-w-md mx-auto">
                  All heroes with the required abilities are either already deployed on active
                  missions or currently on standby. Complete or recall an active op to free them up.
                </p>
              </div>
            ) : (
              eligibleCandidates.map((entry, index) => {
                const { hero, matchScore, matchedAbilities, missingAbilities } = entry;

                return (
                  <div
                    key={hero.id}
                    className="p-4 rounded-xl bg-slate-950/85 border border-slate-800 hover:border-cyan-500/40 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-2 flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <div
                          className="w-9 h-9 rounded-lg flex items-center justify-center font-bold text-xs shrink-0 border border-white/10"
                          style={{
                            backgroundColor: `${hero.accentColor}25`,
                            color: hero.accentColor,
                          }}
                        >
                          {hero.avatarInitials}
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h4 className="text-sm font-bold text-white">{hero.codename}</h4>
                            {index === 0 && (
                              <span className="px-2 py-0.5 rounded font-mono text-[10px] font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-400/40">
                                ★ BEST MATCH
                              </span>
                            )}
                            <span
                              className={`px-2 py-0.5 rounded font-mono text-[10px] font-bold ${
                                matchScore >= 75
                                  ? 'bg-emerald-500/20 text-emerald-300'
                                  : 'bg-cyan-500/20 text-cyan-300'
                              }`}
                            >
                              {matchScore}% MATCH
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-400">
                            {hero.name} • {hero.expertise}
                          </p>
                        </div>
                      </div>

                      {/* Matched & Missing Criteria Chips */}
                      <div className="flex flex-wrap gap-1.5">
                        {matchedAbilities.map((ab) => (
                          <span
                            key={ab}
                            className="px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                          >
                            ✓ {ab}
                          </span>
                        ))}
                        {missingAbilities.map((ab) => (
                          <span
                            key={ab}
                            className="px-2 py-0.5 rounded text-[10px] font-mono bg-slate-900 text-slate-500 border border-slate-800 line-through"
                          >
                            {ab}
                          </span>
                        ))}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleAssign(hero.id)}
                      className="w-full sm:w-auto px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs uppercase tracking-wider shrink-0 cursor-pointer"
                    >
                      Assign Hero
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-slate-800 flex items-center justify-between bg-slate-950/60">
          <span className="text-[11px] font-mono text-slate-400">
            Assigned Squad:{' '}
            <strong className="text-cyan-300">{mission.assignedHeroIds.length}</strong>{' '}
            operative(s)
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-mono uppercase cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
