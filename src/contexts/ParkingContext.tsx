import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import {
  Vehicle,
  ParkingSlot,
  ParkingSession,
  ParkingLot,
  User,
  Driver,
  SystemLog,
  ValetAssignment,
  ValetStatus,
  Booking,
  WalletTransaction,
} from '@/types/parking';
import { RentalListing, RentalBooking } from '@/types/rental';
import { INITIAL_RENTAL_LISTINGS, INITIAL_BOOKINGS } from '@/data/rentalData';
import {
  DEMO_VEHICLES,
  DEMO_HISTORY,
  DEMO_SLOTS,
  DEFAULT_LOTS,
  DEFAULT_DRIVERS,
  DEFAULT_VALET_ASSIGNMENTS,
  DEFAULT_WALLET,
  StoredWalletState,
} from '@/data/defaultParkingData';
import { STORAGE_KEYS, safeReadJSON, safeWriteJSON, clearAuthStorage } from '@/lib/storage';
import { getCurrentUser, onAuthStateChange, signOut } from '@/services/authService';

interface ParkingContextType {
  user: User | null;
  setUser: (user: User | null) => void;
  logout: () => Promise<void>;
  isLoading: boolean;
  vehicles: Vehicle[];
  setVehicles: React.Dispatch<React.SetStateAction<Vehicle[]>>;
  slots: ParkingSlot[];
  setSlots: React.Dispatch<React.SetStateAction<ParkingSlot[]>>;
  activeSession: ParkingSession | null;
  setActiveSession: (session: ParkingSession | null) => void;
  selectedVehicle: Vehicle | null;
  setSelectedVehicle: (vehicle: Vehicle | null) => void;
  history: ParkingSession[];
  setHistory: React.Dispatch<React.SetStateAction<ParkingSession[]>>;
  parkingLots: ParkingLot[];
  addParkingLot: (lot: ParkingLot) => void;
  updateParkingLot: (lot: ParkingLot) => void;
  deleteParkingLot: (id: string) => void;
  drivers: Driver[];
  setDrivers: React.Dispatch<React.SetStateAction<Driver[]>>;
  globalTickets: ParkingSession[];
  setGlobalTickets: React.Dispatch<React.SetStateAction<ParkingSession[]>>;
  systemLogs: SystemLog[];
  addLog: (log: Omit<SystemLog, 'id' | 'timestamp'>) => void;
  demandWeights: Record<string, number>;
  setDemandWeights: (weights: Record<string, number>) => void;
  isSurgeActive: boolean;
  setIsSurgeActive: (active: boolean) => void;
  valetAssignments: ValetAssignment[];
  requestValet: (assignment: Omit<ValetAssignment, 'id' | 'status' | 'timestamp'>) => void;
  registerDriver: (driver: Driver) => void;
  updateValetStatus: (id: string, status: ValetStatus, driverId?: string, slotId?: string, slotName?: string) => void;
  bookings: Booking[];
  addBooking: (booking: Booking) => void;
  cancelBooking: (id: string) => void;
  walletBalance: number;
  walletTransactions: WalletTransaction[];
  topUpWallet: (amount: number, title?: string) => void;
  payWithWallet: (amount: number, title: string) => boolean;
  rentalListings: RentalListing[];
  addRentalListing: (listing: RentalListing) => void;
  rentalBookings: RentalBooking[];
  addRentalBooking: (booking: RentalBooking) => void;
}

const ParkingContext = createContext<ParkingContextType | undefined>(undefined);

export function ParkingProvider({ children }: { children: ReactNode }) {
  const [user, setUserState] = useState<User | null>(() =>
    safeReadJSON<User | null>(STORAGE_KEYS.USER, null)
  );
  const [isLoading, setIsLoading] = useState(true);

  const [vehicles, setVehicles] = useState<Vehicle[]>(() => {
    const saved = safeReadJSON<Vehicle[] | null>(STORAGE_KEYS.VEHICLES, null);
    if (saved && saved.length > 0) return saved;
    safeWriteJSON(STORAGE_KEYS.VEHICLES, DEMO_VEHICLES);
    return DEMO_VEHICLES;
  });

  const [slots, setSlots] = useState<ParkingSlot[]>(() => {
    const saved = safeReadJSON<ParkingSlot[] | null>(STORAGE_KEYS.SLOTS, null);
    if (saved && saved.length > 0) return saved;
    safeWriteJSON(STORAGE_KEYS.SLOTS, DEMO_SLOTS);
    return DEMO_SLOTS;
  });

  const [activeSession, setActiveSessionState] = useState<ParkingSession | null>(() =>
    safeReadJSON<ParkingSession | null>(STORAGE_KEYS.ACTIVE_SESSION, null)
  );
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);

  const [history, setHistory] = useState<ParkingSession[]>(() => {
    const saved = safeReadJSON<ParkingSession[] | null>(STORAGE_KEYS.HISTORY, null);
    if (saved) return saved;
    safeWriteJSON(STORAGE_KEYS.HISTORY, DEMO_HISTORY);
    return DEMO_HISTORY;
  });

  const [parkingLots, setParkingLots] = useState<ParkingLot[]>(() => {
    const saved = safeReadJSON<ParkingLot[] | null>(STORAGE_KEYS.LOTS, null);
    if (saved && saved.length > 0) return saved;
    safeWriteJSON(STORAGE_KEYS.LOTS, DEFAULT_LOTS);
    return DEFAULT_LOTS;
  });

  const [drivers, setDrivers] = useState<Driver[]>(() => {
    const saved = safeReadJSON<Driver[] | null>(STORAGE_KEYS.DRIVERS, null);
    if (saved && saved.length > 0) return saved;
    safeWriteJSON(STORAGE_KEYS.DRIVERS, DEFAULT_DRIVERS);
    return DEFAULT_DRIVERS;
  });

  const [globalTickets, setGlobalTickets] = useState<ParkingSession[]>([]);
  const [systemLogs, setSystemLogs] = useState<SystemLog[]>([
    {
      id: 'init-1',
      user: 'system',
      action: 'System nodes initialized',
      severity: 'low',
      timestamp: new Date().toISOString(),
    },
  ]);

  const [demandWeights, setDemandWeights] = useState<Record<string, number>>({
    '1': 0.85,
    '2': 0.45,
    '3': 0.15,
  });
  const [isSurgeActive, setIsSurgeActive] = useState(false);

  const [valetAssignments, setValetAssignments] = useState<ValetAssignment[]>(() => {
    const saved = safeReadJSON<ValetAssignment[] | null>(STORAGE_KEYS.VALET_ASSIGNMENTS, null);
    if (saved) return saved;
    safeWriteJSON(STORAGE_KEYS.VALET_ASSIGNMENTS, DEFAULT_VALET_ASSIGNMENTS);
    return DEFAULT_VALET_ASSIGNMENTS;
  });

  const [bookings, setBookings] = useState<Booking[]>(() =>
    safeReadJSON<Booking[]>(STORAGE_KEYS.BOOKINGS, [])
  );

  const [wallet, setWallet] = useState<StoredWalletState>(() => {
    const saved = safeReadJSON<StoredWalletState | null>(STORAGE_KEYS.WALLET, null);
    if (saved && typeof saved.balance === 'number') return saved;
    safeWriteJSON(STORAGE_KEYS.WALLET, DEFAULT_WALLET);
    return DEFAULT_WALLET;
  });

  const [rentalListings, setRentalListings] = useState<RentalListing[]>(() =>
    safeReadJSON<RentalListing[]>(STORAGE_KEYS.RENTAL_LISTINGS, INITIAL_RENTAL_LISTINGS)
  );

  const [rentalBookings, setRentalBookings] = useState<RentalBooking[]>(() =>
    safeReadJSON<RentalBooking[]>(STORAGE_KEYS.RENTAL_BOOKINGS, INITIAL_BOOKINGS)
  );

  const setUser = useCallback((nextUser: User | null) => {
    setUserState(nextUser);
    if (nextUser) {
      safeWriteJSON(STORAGE_KEYS.USER, nextUser);
    } else {
      clearAuthStorage();
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await signOut();
    } catch {
      clearAuthStorage();
    }
    setUserState(null);
  }, []);

  const setActiveSession = useCallback((session: ParkingSession | null) => {
    setActiveSessionState(session);
    if (session) {
      safeWriteJSON(STORAGE_KEYS.ACTIVE_SESSION, session);
    } else {
      localStorage.removeItem(STORAGE_KEYS.ACTIVE_SESSION);
    }
  }, []);

  // Persist mutable arrays safely whenever they change
  useEffect(() => {
    safeWriteJSON(STORAGE_KEYS.VEHICLES, vehicles);
  }, [vehicles]);

  useEffect(() => {
    safeWriteJSON(STORAGE_KEYS.SLOTS, slots);
  }, [slots]);

  useEffect(() => {
    safeWriteJSON(STORAGE_KEYS.HISTORY, history);
  }, [history]);

  useEffect(() => {
    safeWriteJSON(STORAGE_KEYS.LOTS, parkingLots);
  }, [parkingLots]);

  useEffect(() => {
    safeWriteJSON(STORAGE_KEYS.DRIVERS, drivers);
  }, [drivers]);

  useEffect(() => {
    safeWriteJSON(STORAGE_KEYS.VALET_ASSIGNMENTS, valetAssignments);
  }, [valetAssignments]);

  useEffect(() => {
    safeWriteJSON(STORAGE_KEYS.BOOKINGS, bookings);
  }, [bookings]);

  useEffect(() => {
    safeWriteJSON(STORAGE_KEYS.WALLET, wallet);
  }, [wallet]);

  useEffect(() => {
    safeWriteJSON(STORAGE_KEYS.RENTAL_LISTINGS, rentalListings);
  }, [rentalListings]);

  useEffect(() => {
    safeWriteJSON(STORAGE_KEYS.RENTAL_BOOKINGS, rentalBookings);
  }, [rentalBookings]);

  const addLog = useCallback((logData: Omit<SystemLog, 'id' | 'timestamp'>) => {
    const newLog: SystemLog = {
      ...logData,
      id: Math.random().toString(36).slice(2, 11),
      timestamp: new Date().toISOString(),
    };
    setSystemLogs((prev) => [newLog, ...prev].slice(0, 100));
  }, []);

  const addBooking = useCallback(
    (booking: Booking) => {
      setBookings((prev) => [...prev, booking]);
      addLog({
        user: user?.name || 'User',
        action: `Scheduled booking at ${booking.location_name}`,
        severity: 'low',
      });
    },
    [addLog, user?.name]
  );

  const cancelBooking = useCallback(
    (id: string) => {
      setBookings((prev) =>
        prev.map((b) => (b.id === id ? { ...b, status: 'cancelled' as const } : b))
      );
      addLog({
        user: user?.name || 'User',
        action: `Cancelled booking ${id}`,
        severity: 'medium',
      });
    },
    [addLog, user?.name]
  );

  const requestValet = useCallback(
    (assignment: Omit<ValetAssignment, 'id' | 'status' | 'timestamp'>) => {
      const newAssignment: ValetAssignment = {
        ...assignment,
        id: `v-${Math.random().toString(36).slice(2, 11)}`,
        status: 'pending',
        timestamp: new Date().toISOString(),
      };
      setValetAssignments((prev) => [newAssignment, ...prev]);
      addLog({
        user: assignment.customer_name,
        action: `Requested valet for ${assignment.type}`,
        severity: 'medium',
      });
    },
    [addLog]
  );

  const registerDriver = useCallback((driver: Driver) => {
    setDrivers((prev) => [...prev, driver]);
  }, []);

  const updateValetStatus = useCallback(
    (id: string, status: ValetStatus, driverId?: string, slotId?: string, slotName?: string) => {
      setValetAssignments((prev) =>
        prev.map((a) =>
          a.id === id
            ? {
                ...a,
                status,
                driver_id: driverId || a.driver_id,
                slot_id: slotId || a.slot_id,
                slot_name: slotName || a.slot_name,
              }
            : a
        )
      );
      addLog({
        user: driverId || 'system',
        action: `Valet ${id} updated to ${status}`,
        severity: 'low',
      });
    },
    [addLog]
  );

  const addParkingLot = useCallback((lot: ParkingLot) => {
    setParkingLots((prev) => [...prev, lot]);
  }, []);

  const updateParkingLot = useCallback((lot: ParkingLot) => {
    setParkingLots((prev) => prev.map((l) => (l.id === lot.id ? lot : l)));
  }, []);

  const deleteParkingLot = useCallback((id: string) => {
    setParkingLots((prev) => prev.filter((l) => l.id !== id));
  }, []);

  const topUpWallet = useCallback((amount: number, title = 'Wallet Top-up') => {
    if (amount <= 0) return;
    setWallet((prev) => ({
      balance: Math.round((prev.balance + amount) * 100) / 100,
      transactions: [
        {
          id: `wt-${Date.now()}`,
          title,
          amount,
          type: 'credit',
          date: new Date().toISOString(),
        },
        ...prev.transactions,
      ],
    }));
  }, []);

  const payWithWallet = useCallback((amount: number, title: string): boolean => {
    let paid = false;
    setWallet((prev) => {
      if (prev.balance < amount) return prev;
      paid = true;
      return {
        balance: Math.round((prev.balance - amount) * 100) / 100,
        transactions: [
          {
            id: `wt-${Date.now()}`,
            title,
            amount,
            type: 'debit',
            date: new Date().toISOString(),
          },
          ...prev.transactions,
        ],
      };
    });
    return paid;
  }, []);

  const addRentalListing = useCallback((listing: RentalListing) => {
    setRentalListings((prev) => [listing, ...prev]);
  }, []);

  const addRentalBooking = useCallback((booking: RentalBooking) => {
    setRentalBookings((prev) => [booking, ...prev]);
  }, []);

  // Synchronize Supabase session on mount & auth state changes without wiping local demo/driver/admin sessions on INITIAL_SESSION
  useEffect(() => {
    let mounted = true;

    const mergePortalRole = (authUser: User): User => {
      const stored = safeReadJSON<User | null>(STORAGE_KEYS.USER, null);
      if (
        authUser.role === 'user' &&
        stored?.id === authUser.id &&
        (stored.role === 'host' || stored.role === 'driver')
      ) {
        return { ...authUser, role: stored.role, is_admin: false };
      }
      return authUser;
    };

    const initAuth = async () => {
      try {
        const currentUser = await getCurrentUser();
        if (mounted && currentUser) {
          const merged = mergePortalRole(currentUser);
          setUserState(merged);
          safeWriteJSON(STORAGE_KEYS.USER, merged);
        }
      } catch (error) {
        console.error('Error loading user session:', error);
      } finally {
        if (mounted) setIsLoading(false);
      }
    };

    void initAuth();

    const { data: authListener } = onAuthStateChange((authUser, event) => {
      if (!mounted) return;
      if (authUser) {
        const merged = mergePortalRole(authUser);
        setUserState(merged);
        safeWriteJSON(STORAGE_KEYS.USER, merged);
      } else if (event === 'SIGNED_OUT') {
        clearAuthStorage();
        setUserState(null);
      }
      setIsLoading(false);
    });

    return () => {
      mounted = false;
      authListener?.subscription?.unsubscribe();
    };
  }, []);

  return (
    <ParkingContext.Provider
      value={{
        user,
        setUser,
        logout,
        isLoading,
        vehicles,
        setVehicles,
        slots,
        setSlots,
        activeSession,
        setActiveSession,
        selectedVehicle,
        setSelectedVehicle,
        history,
        setHistory,
        parkingLots,
        addParkingLot,
        updateParkingLot,
        deleteParkingLot,
        drivers,
        setDrivers,
        globalTickets,
        setGlobalTickets,
        systemLogs,
        addLog,
        demandWeights,
        setDemandWeights,
        isSurgeActive,
        setIsSurgeActive,
        valetAssignments,
        requestValet,
        registerDriver,
        updateValetStatus,
        bookings,
        addBooking,
        cancelBooking,
        walletBalance: wallet.balance,
        walletTransactions: wallet.transactions,
        topUpWallet,
        payWithWallet,
        rentalListings,
        addRentalListing,
        rentalBookings,
        addRentalBooking,
      }}
    >
      {children}
    </ParkingContext.Provider>
  );
}

export function useParking() {
  const context = useContext(ParkingContext);
  if (context === undefined) {
    throw new Error('useParking must be used within a ParkingProvider');
  }
  return context;
}
