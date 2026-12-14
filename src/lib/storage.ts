/**
 * Centralized storage keys and crash-safe JSON persistence helpers.
 */
export const STORAGE_KEYS = {
  USER: 'user',
  PARKING_USER: 'parking_user',
  IS_ADMIN: 'is_admin',
  IS_SUPER_ADMIN: 'is_super_admin',
  VEHICLES: 'parking_vehicles',
  SLOTS: 'parking_slots',
  ACTIVE_SESSION: 'parking_active_session',
  PENDING_BILL: 'parking_pending_bill',
  HISTORY: 'parking_history',
  LOTS: 'parking_lots',
  DRIVERS: 'drivers',
  VALET_ASSIGNMENTS: 'valet_assignments',
  BOOKINGS: 'parking_bookings',
  WALLET: 'parking_wallet',
  RENTAL_LISTINGS: 'parking_rental_listings',
  RENTAL_BOOKINGS: 'parking_rental_bookings',
} as const;

/** Reads and parses JSON from localStorage safely, returning fallback on missing or corrupt data. */
export function safeReadJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch (err) {
    console.warn(`Failed to parse localStorage key "${key}", falling back to default:`, err);
    return fallback;
  }
}

/** Writes JSON to localStorage safely without throwing on quota/private mode errors. */
export function safeWriteJSON<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.warn(`Failed to write localStorage key "${key}":`, err);
  }
}

/** Removes all auth and role-elevation keys from storage during sign-out. */
export function clearAuthStorage(): void {
  try {
    localStorage.removeItem(STORAGE_KEYS.USER);
    localStorage.removeItem(STORAGE_KEYS.PARKING_USER);
    localStorage.removeItem(STORAGE_KEYS.IS_ADMIN);
    localStorage.removeItem(STORAGE_KEYS.IS_SUPER_ADMIN);
  } catch {
    // Ignore storage errors
  }
}
