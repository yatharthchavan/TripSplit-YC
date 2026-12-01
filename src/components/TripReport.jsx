import { useState } from 'react';
import { useTrip } from '../context/TripContext';
import { calculateSettlements } from '../utils/settlements';
import { downloadTripCSV, formatWhatsAppSummary } from '../utils/exportHelpers';

export default function TripReport() {
  const { trip, deleteExpense, generateShareLink } = useTrip();
  const [toast, setToast] = useState('');
  const [filterCategory, setFilterCategory] = useState('All');

  const { transactions } = calculateSettlements(trip.members, trip.expenses);

  const totalSpend = trip.expenses.reduce((s, e) => s + Number(e.amount), 0);
  const fuelSpend = trip.expenses
    .filter((e) => e.category === 'Fuel')
    .reduce((s, e) => s + Number(e.amount), 0);
  const incidentCount = trip.expenses.filter((e) => e.isIncident).length;
  const perPersonAvg = trip.members.length ? totalSpend / trip.members.length : 0;

  const categoryTotals = trip.expenses.reduce((acc, exp) => {
    acc[exp.category] = (acc[exp.category] || 0) + Number(exp.amount);
    return acc;
  }, {});

  const filteredExpenses =
    filterCategory === 'All'
      ? trip.expenses
      : filterCategory === 'Incidents'
      ? trip.expenses.filter((e) => e.isIncident)
      : trip.expenses.filter((e) => e.category === filterCategory);

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  return (
    <section className="glass-panel rounded-3xl p-6 space-y-6 print:p-0">
      {/* Header & Share Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4 print:border-slate-300">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-widest text-indigo-300 print:hidden">
            Live Trip Report
          </span>
          <h2 className="text-xl font-extrabold text-white print:text-black">
            {trip.tripName} — Summary
          </h2>
          <p className="text-xs text-slate-400 print:text-slate-600">
            Travelers: {trip.members.join(', ')}
          </p>
        </div>

        <div className="flex flex-wrap gap-2 print:hidden">
          <button
            type="button"
            onClick={() => {
              generateShareLink();
              notify('Shareable trip URL copied!');
            }}
            className="text-xs font-bold bg-indigo-500/20 text-indigo-200 border border-indigo-400/30 px-3.5 py-2 rounded-xl hover:bg-indigo-500/30 transition cursor-pointer"
          >
            Share Link
          </button>
          <button
            type="button"
            onClick={() => {
              navigator.clipboard.writeText(formatWhatsAppSummary(trip, transactions));
              notify('WhatsApp summary copied!');
            }}
            className="text-xs font-bold bg-emerald-500/20 text-emerald-200 border border-emerald-400/30 px-3.5 py-2 rounded-xl hover:bg-emerald-500/30 transition cursor-pointer"
          >
            Copy Text
          </button>
          <button
            type="button"
            onClick={() => downloadTripCSV(trip, transactions)}
            className="text-xs font-bold bg-white/10 text-slate-200 border border-white/15 px-3.5 py-2 rounded-xl hover:bg-white/20 transition cursor-pointer"
          >
            Export CSV
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="text-xs font-extrabold bg-white text-slate-950 px-4 py-2 rounded-xl hover:bg-slate-200 transition cursor-pointer"
          >
            Print / PDF
          </button>
        </div>
      </div>

      {toast && (
        <div className="bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-xs font-semibold px-4 py-2.5 rounded-xl print:hidden">
          ✓ {toast}
        </div>
      )}

      {/* 4 Glass KPI Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 print:border-slate-300">
          <p className="text-xs text-slate-400 print:text-slate-600">Total Trip Spend</p>
          <p className="font-mono-num text-lg font-bold text-white print:text-black mt-0.5">
            ₹{totalSpend.toFixed(2)}
          </p>
        </div>
        <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 print:border-slate-300">
          <p className="text-xs text-slate-400 print:text-slate-600">Fuel Total</p>
          <p className="font-mono-num text-lg font-bold text-cyan-300 print:text-black mt-0.5">
            ₹{fuelSpend.toFixed(2)}
          </p>
        </div>
        <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 print:border-slate-300">
          <p className="text-xs text-slate-400 print:text-slate-600">Avg / Person</p>
          <p className="font-mono-num text-lg font-bold text-white print:text-black mt-0.5">
            ₹{perPersonAvg.toFixed(2)}
          </p>
        </div>
        <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 print:border-slate-300">
          <p className="text-xs text-slate-400 print:text-slate-600">Incidents</p>
          <p
            className={`font-mono-num text-lg font-bold mt-0.5 ${
              incidentCount > 0 ? 'text-amber-400 print:text-black' : 'text-white print:text-black'
            }`}
          >
            {incidentCount}
          </p>
        </div>
      </div>

      {/* Category Progress Bars */}
      {Object.keys(categoryTotals).length > 0 && (
        <div className="space-y-2.5 print:hidden">
          <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400">
            Spend Breakdown
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {Object.entries(categoryTotals).map(([cat, val]) => {
              const pct = totalSpend > 0 ? Math.round((val / totalSpend) * 100) : 0;
              return (
                <div
                  key={cat}
                  className="p-3 rounded-2xl border border-white/10 bg-white/[0.03]"
                >
                  <div className="flex justify-between text-xs font-semibold mb-1.5">
                    <span className="text-slate-200">{cat}</span>
                    <span className="font-mono-num text-cyan-300">
                      ₹{val.toFixed(0)} ({pct}%)
                    </span>
                  </div>
                  <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden">
                    <div
                      className="bg-gradient-to-r from-indigo-400 to-cyan-400 h-full rounded-full"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Settlements */}
      <div className="space-y-3">
        <h3 className="text-sm font-bold text-white print:text-black">
          Settlements (Who Pays Whom)
        </h3>
        {transactions.length === 0 ? (
          <p className="text-sm text-slate-400 bg-white/[0.03] p-3.5 rounded-2xl border border-white/10 print:text-slate-600 print:border-slate-300">
            Everyone is settled up. Add expenses above to calculate splits.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {transactions.map((t, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between p-3.5 rounded-2xl border border-emerald-400/30 bg-emerald-500/10 print:bg-white print:border-slate-300"
              >
                <div className="text-sm">
                  <span className="font-bold text-white print:text-black">{t.from}</span>
                  <span className="text-slate-400 mx-2">pays</span>
                  <span className="font-bold text-white print:text-black">{t.to}</span>
                </div>
                <span className="font-mono-num text-sm font-bold text-emerald-300 print:text-black">
                  ₹{t.amount.toFixed(2)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Expense & Incident Ledger */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-white print:text-black">
            Expense & Incident Ledger ({filteredExpenses.length})
          </h3>

          <div className="flex flex-wrap gap-1.5 print:hidden">
            {[
              'All',
              'Fuel',
              'Incidents',
              ...Object.keys(categoryTotals).filter((c) => c !== 'Fuel'),
            ].map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilterCategory(tab)}
                className={`text-xs font-semibold px-3 py-1 rounded-xl border transition cursor-pointer ${
                  filterCategory === tab
                    ? 'bg-indigo-500 text-white border-indigo-400'
                    : 'bg-white/5 text-slate-300 border-white/10 hover:bg-white/10'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {filteredExpenses.length === 0 ? (
          <p className="text-sm text-slate-400 py-6 text-center border border-dashed border-white/15 rounded-2xl">
            No items in this view yet.
          </p>
        ) : (
          <div className="overflow-x-auto border border-white/10 rounded-2xl print:border-slate-300">
            <table className="w-full text-sm text-left border-collapse">
              <thead className="bg-white/[0.05] text-[11px] uppercase tracking-wider text-slate-400 border-b border-white/10 print:bg-white print:text-black print:border-slate-300">
                <tr>
                  <th className="py-3 px-4">Item & Notes</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Paid By</th>
                  <th className="py-3 px-4 text-right">Amount</th>
                  <th className="py-3 px-4 text-center print:hidden">Remove</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10 print:divide-slate-300">
                {filteredExpenses.map((exp) => (
                  <tr
                    key={exp.id}
                    className={
                      exp.isIncident
                        ? 'bg-amber-500/10 print:bg-white'
                        : 'hover:bg-white/[0.03] print:bg-white'
                    }
                  >
                    <td className="py-3 px-4">
                      <div className="font-semibold text-white print:text-black flex items-center gap-2">
                        <span>{exp.title}</span>
                        {exp.isIncident && (
                          <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/40 print:border-slate-400 print:text-black print:bg-white">
                            Incident
                          </span>
                        )}
                      </div>
                      {exp.notes && (
                        <p className="text-xs text-slate-400 print:text-slate-600 mt-0.5">
                          {exp.notes}
                        </p>
                      )}
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-300 print:text-black">
                      {exp.category}
                    </td>
                    <td className="py-3 px-4 text-xs font-semibold text-slate-200 print:text-black">
                      {exp.paidBy}
                    </td>
                    <td className="py-3 px-4 text-right font-mono-num font-bold text-white print:text-black">
                      ₹{Number(exp.amount).toFixed(2)}
                    </td>
                    <td className="py-3 px-4 text-center print:hidden">
                      <button
                        type="button"
                        onClick={() => deleteExpense(exp.id)}
                        className="text-xs text-slate-400 hover:text-rose-400 cursor-pointer transition"
                      >
                        ✕
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}