import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Crosshair,
  Shield,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useMissions } from '../../context/MissionContext';
import { ALL_ABILITIES } from '../../data/abilities';
import { AvailabilityBadge, PriorityBadge } from '../../components/ui/Badges';

export default function HeroPortalPage({ activeTab }) {
  const { currentHeroProfile: hero, refreshHeroProfile, updateHeroProfile } = useAuth();
  const { missions, updateMissionStatus } = useMissions();

  const [editExpertise, setEditExpertise] = useState(hero?.expertise || '');
  const [editAbilities, setEditAbilities] = useState(hero?.abilities || []);
  const [editAvailability, setEditAvailability] = useState(hero?.availability || 'AVAILABLE');
  const [feedback, setFeedback] = useState(null);
  const [profileDirty, setProfileDirty] = useState(false);

  useEffect(() => {
    if (!hero || profileDirty) return;
    // Keep the editor aligned with profile changes returned by the backend.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setEditExpertise(hero.expertise);
    setEditAbilities(hero.abilities);
    setEditAvailability(hero.availability);
  }, [hero, profileDirty]);

  useEffect(() => {
    if (hero?.recoveryStatus !== 'RESTING') return undefined;
    const intervalId = window.setInterval(() => {
      refreshHeroProfile().catch((error) => {
        setFeedback({
          type: 'ERROR',
          text: `Could not refresh rest status: ${error.message}`,
        });
      });
    }, 15_000);
    return () => window.clearInterval(intervalId);
  }, [hero?.recoveryStatus, refreshHeroProfile]);

  if (!hero) return null;

  // Pull ONLY the missions assigned to THIS logged-in superhero
  const myMissions = missions.filter((m) => m.assignedHeroIds.includes(hero.id));
  const activeOps = myMissions.filter((m) => m.status !== 'COMPLETED');
  const pastOps = myMissions.filter((m) => m.status === 'COMPLETED');

  const handleStatusUpdate = async (missionId, nextStatus) => {
    const res = await updateMissionStatus(missionId, nextStatus);
    if (res.ok) {
      setFeedback({ type: 'OK', text: res.message });
    }
  };

  const toggleAbility = (ab) => {
    setProfileDirty(true);
    setEditAbilities((prev) =>
      prev.includes(ab) ? prev.filter((item) => item !== ab) : [...prev, ab]
    );
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    const res = await updateHeroProfile(hero.id, {
      expertise: editExpertise,
      abilities: editAbilities,
      availability: editAvailability,
    });
    if (!res.ok) {
      setFeedback({ type: 'ERROR', text: res.error });
      return;
    }
    setProfileDirty(false);
    setFeedback({ type: 'OK', text: res.message });
  };

  // =========================================================================
  // SUB-VIEW 1: SELF-SERVICE PROFILE & ABILITIES EDITOR
  // =========================================================================
  if (activeTab === 'hero-profile') {
    const recoveryTime = hero.restCompletesAt
      ? new Date(hero.restCompletesAt).toLocaleString()
      : null;
    return (
      <div className="max-w-3xl mx-auto space-y-4">
        {feedback && (
          <div
            className={`p-3.5 rounded-xl border text-xs flex items-center justify-between gap-2 ${
              feedback.type === 'ERROR'
                ? 'bg-red-500/10 border-red-500/35 text-red-300'
                : 'bg-emerald-500/10 border-emerald-500/35 text-emerald-300'
            }`}
          >
            <span className="flex items-center gap-2">
              {feedback.type === 'ERROR' ? (
                <AlertTriangle className="w-4 h-4 shrink-0" />
              ) : (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              )}
              {feedback.text}
            </span>
            <button
              type="button"
              onClick={() => setFeedback(null)}
              className="text-[11px] font-mono uppercase underline cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        <form
          onSubmit={handleSaveProfile}
          className="p-6 rounded-2xl bg-[#0A1020]/95 border border-cyan-500/25 space-y-6"
        >
          <div className="flex items-center gap-4 border-b border-slate-800 pb-4">
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center text-xl font-extrabold border border-white/15 shrink-0"
              style={{ backgroundColor: `${hero.accentColor}25`, color: hero.accentColor }}
            >
              {hero.avatarInitials}
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">{hero.codename} Dossier Settings</h3>
              <p className="text-xs text-slate-400">
                Changes sync immediately with Director Nick Fury&apos;s Command Center.
              </p>
            </div>
          </div>

          {/* Availability Toggle */}
          <div>
            <label className="block text-xs font-mono uppercase text-slate-400 mb-2">
              Deployment Availability
            </label>
            <p className="text-[11px] font-mono text-cyan-300 mb-2">
              ENERGY: {hero.energy ?? 0}/{hero.maxEnergy ?? 0}
            </p>
            <div className="grid grid-cols-3 gap-2.5">
              {['AVAILABLE', 'ON_MISSION', 'STANDBY'].map((status) => (
                <button
                  type="button"
                  key={status}
                  onClick={() => {
                    setProfileDirty(true);
                    setEditAvailability(status);
                  }}
                  disabled={
                    hero.recoveryStatus === 'RESTING' ||
                    (hero.availability === 'ON_MISSION' && status !== 'ON_MISSION')
                  }
                  className={`py-2.5 rounded-xl text-xs font-mono border transition-all cursor-pointer ${
                    editAvailability === status
                      ? 'bg-cyan-500/20 text-cyan-300 border-cyan-400 font-bold'
                      : 'bg-slate-900 text-slate-400 border-slate-800 hover:border-slate-600'
                  }`}
                >
                  {status === 'STANDBY'
                    ? hero.recoveryStatus === 'RESTING'
                      ? 'RESTING'
                      : 'START REST'
                    : status.replace('_', ' ')}
                </button>
              ))}
            </div>
            <p className="text-[11px] text-slate-500 mt-1.5 font-mono">
              {hero.recoveryStatus === 'RESTING'
                ? `Rest in progress. Energy recovery completes ${recoveryTime || 'soon'}; deployment resumes automatically.`
                : `Starting rest reduces workload by 15% once and restores energy after ${hero.restLimit || 1} hour(s).`}
            </p>
          </div>

          {/* Expertise Input */}
          <div>
            <label className="block text-xs font-mono uppercase text-slate-400 mb-1.5">
              Tactical Expertise
            </label>
            <input
              type="text"
              value={editExpertise}
              onChange={(e) => {
                setProfileDirty(true);
                setEditExpertise(e.target.value);
              }}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:border-cyan-400 focus:outline-none"
            />
          </div>

          {/* Abilities Multi-Select */}
          <div>
            <label className="block text-xs font-mono uppercase text-slate-400 mb-2">
              Combat &amp; Tactical Abilities ({editAbilities.length} active)
            </label>
            <div className="flex flex-wrap gap-2 p-3 rounded-xl bg-slate-950/70 border border-slate-800">
              {ALL_ABILITIES.map((ab) => {
                const selected = editAbilities.includes(ab);
                return (
                  <button
                    type="button"
                    key={ab}
                    onClick={() => toggleAbility(ab)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-all cursor-pointer ${
                      selected
                        ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/50'
                        : 'bg-slate-900 text-slate-400 border border-slate-800 hover:border-slate-600'
                    }`}
                  >
                    {selected ? '✓ ' : '+ '}
                    {ab}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold text-xs uppercase tracking-wider cursor-pointer"
          >
            Save &amp; Sync with Baxter Command
          </button>
        </form>
      </div>
    );
  }

  // =========================================================================
  // SUB-VIEW 2: COMMAND HUD & ASSIGNED MISSIONS
  // =========================================================================
  return (
    <div className="space-y-6">
      {feedback && (
        <div className={`p-3.5 rounded-xl border text-xs flex items-center justify-between gap-2 ${
          feedback.type === 'ERROR'
            ? 'bg-red-500/10 border-red-500/35 text-red-300'
            : 'bg-emerald-500/10 border-emerald-500/35 text-emerald-300'
        }`}>
          <span className="flex items-center gap-2">
            {feedback.type === 'ERROR'
              ? <AlertTriangle className="w-4 h-4 shrink-0" />
              : <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
            {feedback.text}
          </span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-[11px] font-mono uppercase underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* High Workload Personal Notice */}
      {hero.fatigue >= 80 && (
        <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/35 text-xs text-amber-200 flex items-center gap-2.5">
          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
          <span>
            <strong className="font-mono uppercase text-amber-300">Medical Advisory:</strong> Your
            operational workload is at <strong>{hero.fatigue}%</strong>. Consider switching to
            STANDBY in Profile &amp; Abilities after completing your active op.
          </span>
        </div>
      )}

      {/* Operative Identity Header Card */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-[#0B1428] via-[#091122] to-[#080D1A] border border-cyan-500/25 flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          <div
            className="w-16 h-16 rounded-2xl flex items-center justify-center text-2xl font-extrabold border border-white/15 shrink-0"
            style={{ backgroundColor: `${hero.accentColor}25`, color: hero.accentColor }}
          >
            {hero.avatarInitials}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl font-extrabold text-white">{hero.codename}</h2>
              <AvailabilityBadge
                availability={hero.availability}
                recoveryStatus={hero.recoveryStatus}
              />
            </div>
            <p className="text-xs text-slate-400 mt-1">
              {hero.name} • Clearance Level {hero.clearanceLevel} • {hero.expertise}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-6 bg-slate-950/70 px-5 py-3 rounded-xl border border-slate-800">
          <div>
            <span className="text-[10px] font-mono text-slate-400 block">WORKLOAD</span>
            <span
              className={`text-lg font-extrabold font-mono ${
                hero.fatigue >= 80 ? 'text-amber-400' : 'text-cyan-400'
              }`}
            >
              {hero.fatigue}%
            </span>
          </div>
          <div className="h-8 w-px bg-slate-800" />
          <div>
            <span className="text-[10px] font-mono text-slate-400 block">ACTIVE OPS</span>
            <span className="text-lg font-extrabold font-mono text-white">{activeOps.length}</span>
          </div>
          <div className="h-8 w-px bg-slate-800" />
          <div>
            <span className="text-[10px] font-mono text-slate-400 block">COMPLETED</span>
            <span className="text-lg font-extrabold font-mono text-emerald-400">
              {hero.completedMissions}
            </span>
          </div>
        </div>
      </div>

      {/* Assigned Active Operations */}
      <div className="space-y-3">
        <h3 className="text-xs font-mono uppercase tracking-wider text-cyan-400 font-bold flex items-center gap-2">
          <Crosshair className="w-4 h-4" />
          Assigned Active Operations ({activeOps.length})
        </h3>

        {activeOps.length === 0 ? (
          <div className="p-10 rounded-2xl bg-[#0A1020]/90 border border-slate-800 text-center space-y-2">
            <Shield className="w-9 h-9 text-cyan-400 mx-auto opacity-80" />
            <p className="text-sm font-semibold text-white">No Active Deployments</p>
            <p className="text-xs text-slate-400">
              You are cleared and standing by for orders from Director Nick Fury.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {activeOps.map((m) => (
              <div
                key={m.id}
                className="p-5 rounded-2xl bg-[#0A1020]/95 border border-cyan-500/30 space-y-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-mono text-cyan-400">{m.code}</span>
                    <h4 className="text-base font-bold text-white mt-0.5">{m.title}</h4>
                  </div>
                  <PriorityBadge priority={m.priority} />
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">{m.description}</p>

                <div className="flex flex-wrap gap-1.5">
                  {m.requiredAbilities.map((ab) => (
                    <span
                      key={ab}
                      className="px-2 py-0.5 rounded text-[10px] font-mono bg-cyan-500/10 text-cyan-300 border border-cyan-500/20"
                    >
                      {ab}
                    </span>
                  ))}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-slate-400 pt-1">
                  <span>Sector: {m.sector}</span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    {m.startDate} → {m.deadline}
                  </span>
                </div>

                <div className="flex gap-2.5 pt-2 border-t border-slate-800">
                  {m.status === 'PENDING' && (
                    <button
                      type="button"
                      onClick={() => handleStatusUpdate(m.id, 'ONGOING')}
                      className="flex-1 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs uppercase cursor-pointer"
                    >
                      Launch Operation
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleStatusUpdate(m.id, 'COMPLETED')}
                    className="flex-1 py-2.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 font-bold text-xs uppercase cursor-pointer"
                  >
                    Report Mission Complete ✓
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Completed Mission History */}
      {activeTab === 'hero-home' && (
        <div className="space-y-3">
          <h3 className="text-xs font-mono uppercase tracking-wider text-slate-400 font-bold">
            Completed Mission History ({pastOps.length})
          </h3>
          {pastOps.length === 0 ? (
            <p className="text-xs text-slate-500 font-mono">
              No archived completions recorded yet.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {pastOps.map((m) => (
                <div
                  key={m.id}
                  className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center justify-between gap-3"
                >
                  <div>
                    <span className="text-[10px] font-mono text-emerald-400">
                      {m.code} • COMPLETED
                    </span>
                    <p className="text-sm font-semibold text-white">{m.title}</p>
                    <p className="text-[11px] font-mono text-slate-500">{m.sector}</p>
                  </div>
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}