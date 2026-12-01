import { useState, useEffect } from 'react';
import { useTrip } from '../context/TripContext';

export default function FuelCalculator() {
  const { trip, vehicles, addExpense, addVehiclePreset } = useTrip();

  const [useOdometer, setUseOdometer] = useState(false);
  const [distance, setDistance] = useState('');
  const [odoStart, setOdoStart] = useState('');
  const [odoEnd, setOdoEnd] = useState('');
  const [isRoundTrip, setIsRoundTrip] = useState(false);

  const [selectedVehicleId, setSelectedVehicleId] = useState(vehicles[0]?.id || '');
  const [mileage, setMileage] = useState(vehicles[0]?.mileage || 18);
  const [fuelPrice, setFuelPrice] = useState(104.5);
  const [paidBy, setPaidBy] = useState(trip.members[0] || '');

  const [showPresetForm, setShowPresetForm] = useState(false);
  const [newVehicleName, setNewVehicleName] = useState('');
  const [addedFlash, setAddedFlash] = useState(false);

  useEffect(() => {
    if (!trip.members.includes(paidBy)) {
      setPaidBy(trip.members[0] || '');
    }
  }, [trip.members, paidBy]);

  const rawKm = useOdometer
    ? Math.max(0, (Number(odoEnd) || 0) - (Number(odoStart) || 0))
    : Number(distance) || 0;

  const effectiveKm = isRoundTrip ? rawKm * 2 : rawKm;
  const fuelNeeded = mileage > 0 ? effectiveKm / mileage : 0;
  const totalFuelCost = fuelNeeded * (Number(fuelPrice) || 0);
  const costPerKm = effectiveKm > 0 ? totalFuelCost / effectiveKm : 0;

  const handleVehicleSelect = (id) => {
    setSelectedVehicleId(id);
    const found = vehicles.find((v) => v.id === id);
    if (found) setMileage(found.mileage);
  };

  const handleSavePreset = () => {
    if (!newVehicleName.trim() || !mileage) return;
    addVehiclePreset(newVehicleName.trim(), mileage);
    setNewVehicleName('');
    setShowPresetForm(false);
  };

  const handleAddFuelToTrip = () => {
    if (totalFuelCost <= 0) return;
    addExpense({
      title: `Fuel (${effectiveKm} km @ ${mileage} km/L)`,
      amount: Math.round(totalFuelCost * 100) / 100,
      category: 'Fuel',
      isIncident: false,
      paidBy: paidBy || trip.members[0],
      participants: trip.members,
      notes: `${fuelNeeded.toFixed(2)} L @ ₹${fuelPrice}/L${isRoundTrip ? ' • Round Trip' : ''}`,
    });
    setAddedFlash(true);
    setTimeout(() => setAddedFlash(false), 1800);
  };

  return (
    <section className="glass-panel rounded-3xl p-6 flex flex-col justify-between space-y-5">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-widest text-cyan-400">
              Fuel Engine
            </span>
            <h2 className="text-lg font-extrabold text-white">Fuel Cost Calculator</h2>
          </div>

          <div className="inline-flex rounded-xl bg-slate-950/60 border border-white/10 p-1 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setUseOdometer(false)}
              className={`px-3 py-1 rounded-lg transition cursor-pointer ${
                !useOdometer ? 'bg-indigo-500 text-white shadow' : 'text-slate-400 hover:text-white'
              }`}
            >
              Direct KM
            </button>
            <button
              type="button"
              onClick={() => setUseOdometer(true)}
              className={`px-3 py-1 rounded-lg transition cursor-pointer ${
                useOdometer ? 'bg-indigo-500 text-white shadow' : 'text-slate-400 hover:text-white'
              }`}
            >
              Odometer
            </button>
          </div>
        </div>

        {/* Vehicle Preset */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-slate-300">Vehicle Preset</label>
            <button
              type="button"
              onClick={() => setShowPresetForm(!showPresetForm)}
              className="text-xs font-semibold text-cyan-400 hover:text-cyan-300 cursor-pointer"
            >
              {showPresetForm ? 'Close' : '+ Save Preset'}
            </button>
          </div>

          <select
            value={selectedVehicleId}
            onChange={(e) => handleVehicleSelect(e.target.value)}
            className="glass-input w-full rounded-xl px-3 py-2.5 text-sm"
          >
            {vehicles.map((v) => (
              <option key={v.id} value={v.id}>
                {v.name} — {v.mileage} km/L
              </option>
            ))}
          </select>

          {showPresetForm && (
            <div className="flex gap-2 pt-1">
              <input
                type="text"
                placeholder="e.g., Swift Petrol"
                value={newVehicleName}
                onChange={(e) => setNewVehicleName(e.target.value)}
                className="glass-input flex-1 rounded-xl px-3 py-1.5 text-xs"
              />
              <button
                type="button"
                onClick={handleSavePreset}
                className="bg-cyan-500 text-slate-950 text-xs font-bold px-3 py-1.5 rounded-xl hover:bg-cyan-400 cursor-pointer"
              >
                Save
              </button>
            </div>
          )}
        </div>

        {/* Distance or Odometer */}
        {useOdometer ? (
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Start Odometer
              </label>
              <input
                type="number"
                placeholder="12400"
                value={odoStart}
                onChange={(e) => setOdoStart(e.target.value)}
                className="glass-input font-mono-num w-full rounded-xl px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                End Odometer
              </label>
              <input
                type="number"
                placeholder="12650"
                value={odoEnd}
                onChange={(e) => setOdoEnd(e.target.value)}
                className="glass-input font-mono-num w-full rounded-xl px-3 py-2 text-sm"
              />
            </div>
          </div>
        ) : (
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Distance Driven (km)
            </label>
            <input
              type="number"
              placeholder="e.g., 140"
              value={distance}
              onChange={(e) => setDistance(e.target.value)}
              className="glass-input font-mono-num w-full rounded-xl px-3 py-2 text-sm"
            />
          </div>
        )}

        {/* Mileage & Fuel Price */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Average (km/L)
            </label>
            <input
              type="number"
              step="0.1"
              value={mileage}
              onChange={(e) => setMileage(Number(e.target.value))}
              className="glass-input font-mono-num w-full rounded-xl px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Fuel Price (₹/L)
            </label>
            <input
              type="number"
              step="0.01"
              value={fuelPrice}
              onChange={(e) => setFuelPrice(e.target.value)}
              className="glass-input font-mono-num w-full rounded-xl px-3 py-2 text-sm"
            />
          </div>
        </div>

        {/* Round Trip Glass Toggle */}
        <label className="flex items-center justify-between p-3 rounded-2xl bg-white/[0.04] border border-white/10 cursor-pointer hover:bg-white/[0.07] transition">
          <span className="text-xs font-semibold text-slate-200">Round Trip (2x Distance)</span>
          <input
            type="checkbox"
            checked={isRoundTrip}
            onChange={(e) => setIsRoundTrip(e.target.checked)}
            className="h-4 w-4 accent-cyan-400 rounded"
          />
        </label>
      </div>

      {/* Glowing Frosted Fuel Summary Box */}
      <div className="rounded-2xl bg-gradient-to-br from-indigo-500/20 via-slate-900/70 to-cyan-500/20 border border-indigo-400/30 p-4 space-y-3">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-[11px] uppercase tracking-wider text-indigo-200 font-semibold">
              Total Fuel Cost
            </p>
            <p className="font-mono-num text-2xl font-bold text-white">
              ₹{totalFuelCost.toFixed(2)}
            </p>
          </div>
          <div className="text-right font-mono-num text-xs text-slate-300 space-y-0.5">
            <p>{effectiveKm} km total</p>
            <p className="text-cyan-300">
              {fuelNeeded.toFixed(2)} L (₹{costPerKm.toFixed(2)}/km)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 pt-2 border-t border-white/10">
          <select
            value={paidBy}
            onChange={(e) => setPaidBy(e.target.value)}
            className="glass-input text-xs rounded-xl px-3 py-2"
          >
            {trip.members.map((m) => (
              <option key={m} value={m}>
                Paid by {m}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleAddFuelToTrip}
            disabled={totalFuelCost <= 0}
            className="flex-1 bg-gradient-to-r from-indigo-500 to-cyan-500 hover:from-indigo-400 hover:to-cyan-400 disabled:opacity-40 text-slate-950 text-xs font-extrabold py-2.5 px-4 rounded-xl shadow-lg shadow-indigo-500/25 transition cursor-pointer"
          >
            {addedFlash ? '✓ Added to Trip!' : '+ Add Fuel to Trip'}
          </button>
        </div>
      </div>
    </section>
  );
}