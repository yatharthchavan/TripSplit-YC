import { useState } from 'react';
import { useTrip } from '../context/TripContext';

export default function TripSidebar() {
  const { trips, trip, createTrip, selectTrip, deleteTrip } = useTrip();
  const [newTripName, setNewTripName] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  const handleCreate = (e) => {
    e.preventDefault();
    createTrip(newTripName.trim() || `Trip #${trips.length + 1}`);
    setNewTripName('');
    setIsCreating(false);
  };

  return (
    <aside className="glass-panel rounded-3xl p-5 flex flex-col gap-4 print:hidden">
      <div className="flex items-center justify-between">
        <h2 className="text-xs font-bold uppercase tracking-widest text-slate-300">
          Saved Trips ({trips.length})
        </h2>
        <button
          type="button"
          onClick={() => setIsCreating(!isCreating)}
          className="text-xs font-bold bg-white/10 hover:bg-white/20 border border-white/15 text-white px-3 py-1.5 rounded-xl transition cursor-pointer"
        >
          {isCreating ? 'Cancel' : '+ New'}
        </button>
      </div>

      {isCreating && (
        <form onSubmit={handleCreate} className="flex gap-2">
          <input
            type="text"
            placeholder="e.g., Goa Drive..."
            value={newTripName}
            onChange={(e) => setNewTripName(e.target.value)}
            autoFocus
            className="glass-input flex-1 text-xs rounded-xl px-3 py-2"
          />
          <button
            type="submit"
            className="text-xs font-bold bg-indigo-500 text-white px-3 py-2 rounded-xl hover:bg-indigo-400 cursor-pointer"
          >
            Add
          </button>
        </form>
      )}

      <div className="space-y-2.5 max-h-[26rem] overflow-y-auto pr-1">
        {trips.map((t) => {
          const isActive = t.id === trip.id;
          const total = t.expenses.reduce((s, e) => s + Number(e.amount), 0);
          const incidentCount = t.expenses.filter((e) => e.isIncident).length;

          return (
            <div
              key={t.id}
              onClick={() => selectTrip(t.id)}
              className={`group p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${
                isActive
                  ? 'bg-gradient-to-r from-indigo-500/25 to-cyan-500/15 border-indigo-400/50 shadow-lg shadow-indigo-950/40'
                  : 'bg-white/[0.03] border-white/10 hover:bg-white/[0.08]'
              }`}
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-bold truncate text-white">{t.tripName}</p>
                  {incidentCount > 0 && (
                    <span className="text-[10px] font-bold bg-amber-400/20 text-amber-300 border border-amber-400/30 px-1.5 py-0.5 rounded-full">
                      {incidentCount} alert
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2.5 text-xs text-slate-400 mt-1.5">
                  <span>{t.members.length} people</span>
                  <span>•</span>
                  <span className="font-mono-num font-bold text-cyan-300">
                    ₹{total.toFixed(0)}
                  </span>
                </div>
              </div>

              {trips.length > 1 && (
                <button
                  type="button"
                  title="Delete trip"
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteTrip(t.id);
                  }}
                  className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-rose-400 px-2 py-1 text-xs transition cursor-pointer"
                >
                  ✕
                </button>
              )}
            </div>
          );
        })}
      </div>
    </aside>
  );
}