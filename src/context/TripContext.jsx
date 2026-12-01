import { createContext, useContext, useState, useEffect } from 'react';

const TripContext = createContext();

const createNewTripObject = (name = 'New Road Trip') => ({
  id: crypto.randomUUID(),
  tripName: name,
  createdAt: new Date().toISOString(),
  members: ['Friend 1', 'Friend 2'],
  expenses: [],
});

const DEFAULT_VEHICLES = [
  { id: 'v1', name: 'Hatchback (Petrol)', mileage: 18 },
  { id: 'v2', name: 'Sedan / SUV (Diesel)', mileage: 20 },
  { id: 'v3', name: 'Bike (150cc)', mileage: 45 },
];

export function TripProvider({ children }) {
  const [store, setStore] = useState(() => {
    // 1. Check if opened from a shared URL link
    if (window.location.hash.startsWith('#trip=')) {
      try {
        const encoded = window.location.hash.replace('#trip=', '');
        const sharedTrip = JSON.parse(decodeURIComponent(atob(encoded)));
        const importedTrip = { ...sharedTrip, id: crypto.randomUUID() };
        return {
          activeTripId: importedTrip.id,
          trips: [importedTrip],
          vehicles: DEFAULT_VEHICLES,
        };
      } catch (e) {
        console.error('Invalid share link', e);
      }
    }

    // 2. Load multi-trip data from localStorage
    const saved = localStorage.getItem('travel_expense_multitrip_v2');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.trips?.length) return parsed;
      } catch (e) {
        console.error('Failed to parse saved trips', e);
      }
    }

    const initialTrip = createNewTripObject('Pune to Lonavala Drive');
    return {
      activeTripId: initialTrip.id,
      trips: [initialTrip],
      vehicles: DEFAULT_VEHICLES,
    };
  });

  useEffect(() => {
    localStorage.setItem('travel_expense_multitrip_v2', JSON.stringify(store));
  }, [store]);

  const activeTrip =
    store.trips.find((t) => t.id === store.activeTripId) || store.trips[0];

  const updateActiveTrip = (updater) => {
    setStore((prev) => ({
      ...prev,
      trips: prev.trips.map((t) =>
        t.id === activeTrip.id ? updater(t) : t
      ),
    }));
  };

  // Multi-trip actions
  const createTrip = (name) => {
    const newTrip = createNewTripObject(name || `Trip #${store.trips.length + 1}`);
    setStore((prev) => ({
      ...prev,
      activeTripId: newTrip.id,
      trips: [newTrip, ...prev.trips],
    }));
  };

  const selectTrip = (id) => {
    window.history.replaceState(null, '', window.location.pathname);
    setStore((prev) => ({ ...prev, activeTripId: id }));
  };

  const deleteTrip = (id) => {
    setStore((prev) => {
      const remaining = prev.trips.filter((t) => t.id !== id);
      if (remaining.length === 0) {
        const fallback = createNewTripObject('Weekend Road Trip');
        return { ...prev, activeTripId: fallback.id, trips: [fallback] };
      }
      const nextActiveId =
        prev.activeTripId === id ? remaining[0].id : prev.activeTripId;
      return { ...prev, activeTripId: nextActiveId, trips: remaining };
    });
  };

  // Active trip actions
  const updateTripName = (tripName) => {
    updateActiveTrip((t) => ({ ...t, tripName }));
  };

  const addMember = (name) => {
    const trimmed = name.trim();
    if (!trimmed || activeTrip.members.includes(trimmed)) return;
    updateActiveTrip((t) => ({ ...t, members: [...t.members, trimmed] }));
  };

  const removeMember = (name) => {
    if (activeTrip.members.length <= 1) return;
    updateActiveTrip((t) => ({
      ...t,
      members: t.members.filter((m) => m !== name),
    }));
  };

  const addExpense = (expense) => {
    updateActiveTrip((t) => ({
      ...t,
      expenses: [
        { ...expense, id: crypto.randomUUID(), date: new Date().toISOString() },
        ...t.expenses,
      ],
    }));
  };

  const deleteExpense = (id) => {
    updateActiveTrip((t) => ({
      ...t,
      expenses: t.expenses.filter((e) => e.id !== id),
    }));
  };

  const addVehiclePreset = (name, mileage) => {
    setStore((prev) => ({
      ...prev,
      vehicles: [
        ...prev.vehicles,
        { id: crypto.randomUUID(), name, mileage: Number(mileage) },
      ],
    }));
  };

  const generateShareLink = () => {
    const encoded = btoa(encodeURIComponent(JSON.stringify(activeTrip)));
    const url = `${window.location.origin}${window.location.pathname}#trip=${encoded}`;
    navigator.clipboard.writeText(url);
    return url;
  };

  return (
    <TripContext.Provider
      value={{
        trips: store.trips,
        trip: activeTrip,
        vehicles: store.vehicles,
        createTrip,
        selectTrip,
        deleteTrip,
        updateTripName,
        addMember,
        removeMember,
        addExpense,
        deleteExpense,
        addVehiclePreset,
        generateShareLink,
      }}
    >
      {children}
    </TripContext.Provider>
  );
}

export const useTrip = () => useContext(TripContext);