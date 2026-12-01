import { useState, useEffect } from 'react';
import { useTrip } from '../context/TripContext';

export default function ExpenseForm() {
  const { trip, addExpense } = useTrip();

  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Tolls & Parking');
  const [isIncident, setIsIncident] = useState(false);
  const [paidBy, setPaidBy] = useState(trip.members[0] || '');
  const [splitType, setSplitType] = useState('equal');
  const [participants, setParticipants] = useState(trip.members);
  const [customSplits, setCustomSplits] = useState({});
  const [notes, setNotes] = useState('');

  useEffect(() => {
    setParticipants(trip.members);
    if (!trip.members.includes(paidBy)) {
      setPaidBy(trip.members[0] || '');
    }
  }, [trip.id, trip.members]);

  const toggleParticipant = (member) => {
    setParticipants((prev) =>
      prev.includes(member) ? prev.filter((m) => m !== member) : [...prev, member]
    );
  };

  const numericAmount = Number(amount) || 0;
  const activeCount = participants.length || 1;
  const perHeadPreview = splitType === 'equal' ? numericAmount / activeCount : 0;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim() || numericAmount <= 0) return;

    addExpense({
      title: title.trim(),
      amount: numericAmount,
      category: isIncident ? 'Incident / Repair' : category,
      isIncident,
      paidBy: paidBy || trip.members[0],
      splitType,
      participants: participants.length ? participants : trip.members,
      customSplits: splitType === 'custom' ? customSplits : null,
      notes: notes.trim(),
    });

    setTitle('');
    setAmount('');
    setIsIncident(false);
    setNotes('');
    setCustomSplits({});
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={`glass-panel rounded-3xl p-6 flex flex-col justify-between space-y-4 transition-all ${
        isIncident ? '!border-amber-400/50 !bg-amber-950/20' : ''
      }`}
    >
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <span
              className={`text-[11px] font-bold uppercase tracking-widest ${
                isIncident ? 'text-amber-400' : 'text-emerald-400'
              }`}
            >
              {isIncident ? 'Incident Alert Mode' : 'Expense & Split'}
            </span>
            <h2 className="text-lg font-extrabold text-white">Add Expense or Incident</h2>
          </div>

          <button
            type="button"
            onClick={() => setIsIncident(!isIncident)}
            className={`text-xs font-bold px-3 py-1.5 rounded-xl border transition cursor-pointer ${
              isIncident
                ? 'bg-amber-400 text-slate-950 border-amber-300 shadow-lg shadow-amber-500/20'
                : 'bg-white/5 text-slate-200 border-white/15 hover:bg-amber-500/20 hover:border-amber-400/40'
            }`}
          >
            {isIncident ? '⚠ Incident Flagged' : '+ Flag Incident'}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              {isIncident ? 'Incident Title' : 'Expense Title'}
            </label>
            <input
              type="text"
              placeholder={isIncident ? 'e.g., Tyre Puncture' : 'e.g., Highway Toll'}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="glass-input w-full rounded-xl px-3 py-2 text-sm"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Amount (₹)</label>
            <input
              type="number"
              step="0.01"
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="glass-input font-mono-num w-full rounded-xl px-3 py-2 text-sm"
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Category</label>
            <select
              value={isIncident ? 'Incident / Repair' : category}
              onChange={(e) => setCategory(e.target.value)}
              disabled={isIncident}
              className="glass-input w-full rounded-xl px-3 py-2 text-sm disabled:opacity-60"
            >
              <option>Tolls & Parking</option>
              <option>Food & Drinks</option>
              <option>Stay / Hotel</option>
              <option>Tickets & Activities</option>
              <option>Other</option>
              {isIncident && <option>Incident / Repair</option>}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Paid By</label>
            <select
              value={paidBy}
              onChange={(e) => setPaidBy(e.target.value)}
              className="glass-input w-full rounded-xl px-3 py-2 text-sm"
            >
              {trip.members.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Split Controls */}
        <div className="space-y-2 pt-1">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-300">Split Between</span>
            <div className="inline-flex rounded-xl bg-slate-950/60 border border-white/10 p-0.5 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setSplitType('equal')}
                className={`px-2.5 py-1 rounded-lg cursor-pointer transition ${
                  splitType === 'equal' ? 'bg-emerald-500 text-slate-950' : 'text-slate-400'
                }`}
              >
                Equal
              </button>
              <button
                type="button"
                onClick={() => setSplitType('custom')}
                className={`px-2.5 py-1 rounded-lg cursor-pointer transition ${
                  splitType === 'custom' ? 'bg-emerald-500 text-slate-950' : 'text-slate-400'
                }`}
              >
                Custom
              </button>
            </div>
          </div>

          {splitType === 'equal' ? (
            <div className="space-y-2">
              <div className="flex flex-wrap gap-2">
                {trip.members.map((m) => {
                  const selected = participants.includes(m);
                  return (
                    <button
                      key={m}
                      type="button"
                      onClick={() => toggleParticipant(m)}
                      className={`text-xs font-semibold px-3 py-1.5 rounded-full border transition cursor-pointer ${
                        selected
                          ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/50'
                          : 'bg-white/5 text-slate-400 border-white/10 hover:bg-white/10'
                      }`}
                    >
                      {selected ? `✓ ${m}` : m}
                    </button>
                  );
                })}
              </div>
              {numericAmount > 0 && (
                <p className="font-mono-num text-xs text-emerald-300/90">
                  ₹{perHeadPreview.toFixed(2)} / person ({participants.length} selected)
                </p>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              {trip.members.map((m) => (
                <div key={m} className="flex items-center gap-2 text-xs">
                  <span className="w-20 truncate font-medium text-slate-300">{m}</span>
                  <input
                    type="number"
                    placeholder="0"
                    value={customSplits[m] || ''}
                    onChange={(e) =>
                      setCustomSplits((prev) => ({ ...prev, [m]: Number(e.target.value) }))
                    }
                    className="glass-input font-mono-num rounded-lg px-2 py-1 w-full"
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">
            Notes / Incident Details
          </label>
          <input
            type="text"
            placeholder="Location, receipt info, or incident notes..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="glass-input w-full rounded-xl px-3 py-2 text-sm"
          />
        </div>
      </div>

      <button
        type="submit"
        className={`w-full text-sm font-extrabold py-2.5 px-4 rounded-xl transition cursor-pointer shadow-lg ${
          isIncident
            ? 'bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 text-slate-950 shadow-amber-500/20'
            : 'bg-gradient-to-r from-emerald-400 to-teal-500 hover:from-emerald-300 hover:to-teal-400 text-slate-950 shadow-emerald-500/20'
        }`}
      >
        {isIncident ? '+ Log Incident to Report' : '+ Add Expense to Trip'}
      </button>
    </form>
  );
}