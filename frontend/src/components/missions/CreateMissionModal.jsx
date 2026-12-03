import { useState } from 'react';
import { AlertTriangle, X } from 'lucide-react';
import { ALL_ABILITIES } from '../../data/abilities';

export default function CreateMissionModal({ isOpen, onClose, onCreate }) {
  // Default dates: today and 2 days later (YYYY-MM-DD format required by <input type="date">)
  const [dateDefaults] = useState(() => {
    const today = new Date().toISOString().slice(0, 10);
    const twoDaysLater = new Date(new Date().getTime() + 2 * 24 * 60 * 60 * 1000)
      .toISOString()
      .slice(0, 10);
    return { today, twoDaysLater };
  });

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [sector, setSector] = useState('Manhattan — Sector 7');
  const [priority, setPriority] = useState('HIGH');
  const [startDate, setStartDate] = useState(dateDefaults.today);
  const [deadline, setDeadline] = useState(dateDefaults.twoDaysLater);
  const [requiredAbilities, setRequiredAbilities] = useState(['Flight', 'Tech & AI']);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Render nothing when the modal is closed
  if (!isOpen) return null;

  const toggleAbility = (ability) => {
    setRequiredAbilities((prev) =>
      prev.includes(ability)
        ? prev.filter((item) => item !== ability)
        : [...prev, ability]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!title.trim()) {
      setError('Please enter a Mission Title.');
      return;
    }

    if (requiredAbilities.length === 0) {
      setError('Select at least one Required Hero Ability for best-fit matching.');
      return;
    }

    // Protect Branch 5's conflict engine from inverted date ranges!
    if (new Date(deadline) < new Date(startDate)) {
      setError('Deadline cannot be earlier than the Start Date.');
      return;
    }

    setIsSubmitting(true);
    try {
      await onCreate({
        title,
        description,
        sector,
        priority,
        startDate,
        deadline,
        requiredAbilities,
      });
    } catch (requestError) {
      setError(requestError.message);
      return;
    } finally {
      setIsSubmitting(false);
    }

    // Reset form fields cleanly for the next directive
    setTitle('');
    setDescription('');
    setSector('Manhattan — Sector 7');
    setPriority('HIGH');
    setRequiredAbilities(['Flight', 'Tech & AI']);
    onClose();
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
    >
      {/* e.stopPropagation() stops clicks INSIDE the card from closing the backdrop */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl rounded-2xl bg-[#0A1020] border border-cyan-500/35 shadow-[0_0_40px_rgba(6,182,212,0.16)] overflow-hidden"
      >
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-widest text-cyan-400">
              DIRECTOR LEVEL 10 CLEARANCE
            </span>
            <h3 className="text-base font-bold text-white">Deploy New Mission Directive</h3>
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

        {/* Mission Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[82vh] overflow-y-auto">
          {error && (
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/35 text-xs text-red-300 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 text-red-400" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block text-[11px] font-mono uppercase text-slate-400 mb-1">
              Mission Title *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Latveria Doombot Incursion"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:border-cyan-400 focus:outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-[11px] font-mono uppercase text-slate-400 mb-1">
              Tactical Briefing
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Outline threat parameters, containment rules, and mission goals..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:border-cyan-400 focus:outline-none resize-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-mono uppercase text-slate-400 mb-1">
                Priority Threat Level
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:border-cyan-400 focus:outline-none"
              >
                <option value="CRITICAL">CRITICAL (Omega)</option>
                <option value="HIGH">HIGH</option>
                <option value="MEDIUM">MEDIUM</option>
                <option value="LOW">LOW</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-mono uppercase text-slate-400 mb-1">
                Operation Sector
              </label>
              <input
                type="text"
                value={sector}
                onChange={(e) => setSector(e.target.value)}
                placeholder="e.g., Manhattan — Sector 7"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:border-cyan-400 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-mono uppercase text-slate-400 mb-1">
                Start Date *
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white focus:border-cyan-400 focus:outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-[11px] font-mono uppercase text-slate-400 mb-1">
                Deadline *
              </label>
              <input
                type="date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white focus:border-cyan-400 focus:outline-none"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-mono uppercase text-slate-400 mb-1.5">
              Required Hero Abilities ({requiredAbilities.length} selected) *
            </label>
            <div className="flex flex-wrap gap-1.5 p-2.5 rounded-xl bg-slate-950 border border-slate-800 max-h-32 overflow-y-auto">
              {ALL_ABILITIES.map((ability) => {
                const selected = requiredAbilities.includes(ability);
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

          {/* Footer Buttons */}
          <div className="flex justify-end gap-3 pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-mono uppercase cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold text-xs uppercase tracking-wider shadow-[0_0_20px_rgba(6,182,212,0.25)] cursor-pointer"
            >
              {isSubmitting ? 'Creating Directive...' : 'Create Mission Directive'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}