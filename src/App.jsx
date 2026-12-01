import { useState } from 'react';
import { useTrip } from './context/TripContext';
import TripSidebar from './components/TripSidebar';
import FuelCalculator from './components/FuelCalculator';
import ExpenseForm from './components/ExpenseForm';
import TripReport from './components/TripReport';

export default function App() {
  const { trip, updateTripName, addMember, removeMember } = useTrip();
  const [newMember, setNewMember] = useState('');

  const handleAddMember = (e) => {
    e.preventDefault();
    if (!newMember.trim()) return;
    addMember(newMember);
    setNewMember('');
  };

  return (
    <div className="relative min-h-screen overflow-x-hidden pb-14 print:bg-white print:pb-0">
      {/* Ambient Background Glow Orbs (Hidden in print) */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden -z-10 print:hidden">
        <div className="absolute -top-32 -left-24 h-96 w-96 rounded-full bg-indigo-600/25 blur-[120px]" />
        <div className="absolute top-1/3 -right-24 h-[28rem] w-[28rem] rounded-full bg-cyan-500/20 blur-[130px]" />
        <div className="absolute -bottom-32 left-1/3 h-96 w-96 rounded-full bg-fuchsia-600/20 blur-[130px]" />
      </div>

      {/* Frosted Top Navbar */}
      <nav className="sticky top-0 z-30 border-b border-white/10 bg-slate-950/60 backdrop-blur-xl px-6 py-3.5 print:hidden">
  <div className="max-w-7xl mx-auto flex items-center justify-between">
    <div className="flex items-center gap-3">
      <div className="h-8 w-8 rounded-xl bg-gradient-to-tr from-indigo-500 to-cyan-400 flex items-center justify-center font-extrabold text-slate-950 text-xs shadow-lg shadow-indigo-500/30">
        YC
      </div>
      <div>
        <span className="font-extrabold tracking-tight text-lg bg-gradient-to-r from-white via-indigo-100 to-cyan-200 bg-clip-text text-transparent">
          TripSplit YC
        </span>
      </div>
    </div>

    <div className="flex items-center gap-2 text-xs text-slate-300 bg-white/5 border border-white/10 px-3 py-1.5 rounded-full">
      <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
      <span>Offline Auto-Sync</span>
    </div>
  </div>
</nav>

      {/* Main Responsive Layout */}
      <main className="max-w-7xl mx-auto px-4 pt-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Glass Trip Switcher */}
        <div className="lg:col-span-3 space-y-6 print:hidden">
          <TripSidebar />
        </div>

        {/* Right Column: Active Trip Workspace */}
        <div className="lg:col-span-9 space-y-6 print:col-span-12">
          {/* Active Trip Title & Travelers Glass Header */}
          <header className="glass-panel rounded-3xl p-6 space-y-4 print:hidden">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-widest text-indigo-300 mb-1">
                Active Trip Workspace
              </label>
              <input
                type="text"
                value={trip.tripName}
                onChange={(e) => updateTripName(e.target.value)}
                className="text-2xl sm:text-3xl font-extrabold text-white w-full bg-transparent border-b border-white/10 focus:border-indigo-400 focus:outline-none pb-1 transition"
              />
            </div>

            {/* Travelers Manager */}
            <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-slate-400 mr-1">Travelers:</span>
                {trip.members.map((m) => (
                  <span
                    key={m}
                    className="inline-flex items-center gap-2 bg-white/10 border border-white/15 text-slate-100 text-xs font-semibold px-3 py-1.5 rounded-full backdrop-blur-md"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
                    {m}
                    {trip.members.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeMember(m)}
                        className="text-slate-400 hover:text-rose-400 cursor-pointer transition"
                      >
                        ×
                      </button>
                    )}
                  </span>
                ))}
              </div>

              <form onSubmit={handleAddMember} className="flex gap-2">
                <input
                  type="text"
                  placeholder="Add traveler..."
                  value={newMember}
                  onChange={(e) => setNewMember(e.target.value)}
                  className="glass-input rounded-xl px-3 py-1.5 text-xs w-36 sm:w-44"
                />
                <button
                  type="submit"
                  className="bg-gradient-to-r from-indigo-500 to-cyan-500 hover:from-indigo-400 hover:to-cyan-400 text-slate-950 text-xs font-bold px-3.5 py-1.5 rounded-xl shadow-md shadow-indigo-500/20 cursor-pointer transition"
                >
                  + Add
                </button>
              </form>
            </div>
          </header>

          {/* Calculators Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 print:hidden">
            <FuelCalculator />
            <ExpenseForm />
          </div>

          {/* Live Trip Report & Settlement Ledger */}
          <TripReport />
        </div>
      </main>
    </div>
  );
}