export function PriorityBadge({ priority }) {
  // Lookup object: maps each priority word to its exact Tailwind color classes
  const styles = {
    CRITICAL:
      'bg-red-500/15 text-red-400 border-red-500/40 shadow-[0_0_12px_rgba(239,68,68,0.2)]',
    HIGH: 'bg-amber-500/15 text-amber-400 border-amber-500/40',
    MEDIUM: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/40',
    LOW: 'bg-slate-500/15 text-slate-300 border-slate-500/40',
  };

  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-mono font-bold uppercase tracking-wider rounded border ${
        styles[priority] || styles.MEDIUM
      }`}
    >
      {/* Conditional rendering: show pulsing red dot ONLY when CRITICAL */}
      {priority === 'CRITICAL' && (
        <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-ping" />
      )}
      {priority}
    </span>
  );
}

export function AvailabilityBadge({ availability, recoveryStatus }) {
  const map = {
    AVAILABLE: {
      label: 'Available',
      cls: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
    },
    ON_MISSION: {
      label: 'On Mission',
      cls: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30',
    },
    STANDBY: {
      label: 'Standby / Rest',
      cls: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
    },
  };

  const cfg =
    recoveryStatus === 'RESTING'
      ? { ...map.STANDBY, label: 'Resting' }
      : map[availability] || map.AVAILABLE;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 text-[11px] font-mono uppercase rounded-full border ${cfg.cls}`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current" />
      {cfg.label}
    </span>
  );
}
