import { Shield, X } from 'lucide-react';
import { AvailabilityBadge } from '../ui/Badges';

export default function HeroDossierModal({ hero, onClose }) {
  // Safety guard: render nothing when no hero is selected
  if (!hero) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
    >
      {/* e.stopPropagation() keeps clicks INSIDE the card from closing the modal */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-2xl bg-[#0A1020] border border-cyan-500/35 shadow-[0_0_40px_rgba(6,182,212,0.15)] p-6 space-y-5"
      >
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center text-xl font-extrabold border border-white/15 shrink-0"
              style={{
                backgroundColor: `${hero.accentColor}25`,
                color: hero.accentColor,
              }}
            >
              {hero.avatarInitials}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-lg font-bold text-white">{hero.codename}</h3>
                <AvailabilityBadge
                  availability={hero.availability}
                  recoveryStatus={hero.recoveryStatus}
                />
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                {hero.name} • Clearance Level {hero.clearanceLevel}
              </p>
              <p className="text-[11px] font-mono text-slate-500">{hero.email}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
            aria-label="Close dossier"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Key Operational Metrics */}
        <div className="grid grid-cols-3 gap-2.5 text-center">
          <div className="p-3 rounded-xl bg-slate-950/90 border border-slate-800">
            <span className="text-[10px] font-mono text-slate-400 block">WORKLOAD</span>
            <span
              className={`text-base font-bold font-mono ${
                hero.fatigue >= 80 ? 'text-amber-400' : 'text-cyan-400'
              }`}
            >
              {hero.fatigue}%
            </span>
          </div>
          <div className="p-3 rounded-xl bg-slate-950/90 border border-slate-800">
            <span className="text-[10px] font-mono text-slate-400 block">COMPLETED OPS</span>
            <span className="text-base font-bold font-mono text-emerald-400">
              {hero.completedMissions}
            </span>
          </div>
          <div className="p-3 rounded-xl bg-slate-950/90 border border-slate-800">
            <span className="text-[10px] font-mono text-slate-400 block">ENLISTED</span>
            <span className="text-xs font-mono font-bold text-white">{hero.joinedAt}</span>
          </div>
        </div>

        {/* Declared Specialization */}
        <div className="text-xs text-slate-300 bg-slate-950/70 p-3.5 rounded-xl border border-slate-800">
          <span className="text-[10px] font-mono text-slate-500 uppercase block mb-1">
            Tactical Specialization
          </span>
          {hero.expertise}
        </div>

        {/* Verified Abilities */}
        <div>
          <span className="text-[10px] font-mono text-slate-500 uppercase block mb-2">
            Verified Combat & Field Abilities ({hero.abilities.length})
          </span>
          <div className="flex flex-wrap gap-1.5">
            {hero.abilities.map((ability) => (
              <span
                key={ability}
                className="px-2.5 py-1 rounded-lg text-[11px] font-mono bg-cyan-500/10 text-cyan-300 border border-cyan-500/25"
              >
                {ability}
              </span>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
          <span className="text-[11px] font-mono text-slate-500 flex items-center gap-1.5">
            <Shield className="w-3.5 h-3.5 text-cyan-400" />
            STATUS: {hero.status}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-mono uppercase cursor-pointer"
          >
            Close File
          </button>
        </div>
      </div>
    </div>
  );
}