import {
  Driver,
  ParkingLot,
  ParkingSession,
  ParkingSlot,
  ValetAssignment,
  Vehicle,
  WalletTransaction,
} from '@/types/parking';

export const DEMO_VEHICLES: Vehicle[] = [
  {
    id: '1',
    user_id: 'demo',
    number: 'MH 12 AB 1234',
    type: 'car',
    brand: 'Hyundai',
    model: 'Creta',
    created_at: new Date().toISOString(),
  },
  {
    id: '2',
    user_id: 'demo',
    number: 'MH 14 CD 5678',
    type: 'bike',
    created_at: new Date().toISOString(),
  },
];

export const DEMO_HISTORY: ParkingSession[] = [
  {
    id: '1',
    user_id: 'demo',
    vehicle_id: '1',
    slot_id: 'a2',
    location_name: 'Garuda Mall Parking',
    payment_method: 'upi',
    start_time: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
    end_time: new Date().toISOString(),
    amount: 80,
    status: 'completed',
    created_at: new Date().toISOString(),
    vehicle: DEMO_VEHICLES[0],
    slot: { id: 'a2', name: 'A2', is_available: true },
  },
  {
    id: '2',
    user_id: 'demo',
    vehicle_id: '2',
    slot_id: 'b1',
    location_name: 'Phoenix Market City',
    payment_method: 'wallet',
    start_time: new Date(Date.now() - 26 * 60 * 60 * 1000).toISOString(),
    end_time: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    amount: 40,
    status: 'completed',
    created_at: new Date().toISOString(),
    vehicle: DEMO_VEHICLES[1],
    slot: { id: 'b1', name: 'B1', is_available: true },
  },
];

export const DEMO_SLOTS: ParkingSlot[] = [
  { id: 'a1', name: 'A1', is_available: true, has_ev_charging: true, ev_charge_level: 92 },
  { id: 'a2', name: 'A2', is_available: false },
  { id: 'a3', name: 'A3', is_available: false },
  { id: 'a4', name: 'A4', is_available: true, has_handicap: true },
  { id: 'a5', name: 'A5', is_available: false },
  { id: 'a6', name: 'A6', is_available: true, has_ev_charging: true, ev_charge_level: 85 },

  { id: 'b1', name: 'B1', is_available: true },
  { id: 'b2', name: 'B2', is_available: false },
  { id: 'b3', name: 'B3', is_available: true, has_ev_charging: true, ev_charge_level: 78 },
  { id: 'b4', name: 'B4', is_available: false },
  { id: 'b5', name: 'B5', is_available: true },
  { id: 'b6', name: 'B6', is_available: false },

  { id: 'c1', name: 'C1', is_available: true },
  { id: 'c2', name: 'C2', is_available: true },
  { id: 'c3', name: 'C3', is_available: false },
  { id: 'c4', name: 'C4', is_available: false },
  { id: 'c5', name: 'C5', is_available: true },
  { id: 'c6', name: 'C6', is_available: false },

  { id: 'd1', name: 'D1', is_available: false },
  { id: 'd2', name: 'D2', is_available: true },
  { id: 'd3', name: 'D3', is_available: false },
  { id: 'd4', name: 'D4', is_available: true },
  { id: 'd5', name: 'D5', is_available: false },
  { id: 'd6', name: 'D6', is_available: true },

  { id: 'e1', name: 'E1', is_available: true },
  { id: 'e2', name: 'E2', is_available: false },
  { id: 'e3', name: 'E3', is_available: false },
  { id: 'e4', name: 'E4', is_available: false },
  { id: 'e5', name: 'E5', is_available: true },
  { id: 'e6', name: 'E6', is_available: true },

  { id: 'f1', name: 'F1', is_available: false },
  { id: 'f2', name: 'F2', is_available: true },
  { id: 'f3', name: 'F3', is_available: false },
  { id: 'f4', name: 'F4', is_available: false },
  { id: 'f5', name: 'F5', is_available: true },
  { id: 'f6', name: 'F6', is_available: false },
];

export const DEFAULT_LOTS: ParkingLot[] = [
  { id: '1', name: 'Phoenix Market City', capacity: 120, price: 40, status: 'Active', address: 'Viman Nagar, Pune', location: { lat: 18.5622, lng: 73.9167 } },
  { id: '2', name: 'Seasons Mall', capacity: 80, price: 30, status: 'Active', address: 'Magarpatta, Pune', location: { lat: 18.5197, lng: 73.9312 } },
  { id: '3', name: 'City Center', capacity: 200, price: 50, status: 'Maintenance', address: 'Shivaji Nagar, Pune', location: { lat: 18.5308, lng: 73.8475 } },
];

export const DEFAULT_DRIVERS: Driver[] = [
  { id: 'd1', name: 'Rahul Sharma', email: 'rahul@smartpark.com', phone: '9876543210', licenseNumber: 'DL-1420110012345', managedLocationId: '1', shiftHours: '09:00 - 18:00', performance: 4.8 },
  { id: 'd2', name: 'Amit Patel', email: 'amit@smartpark.com', phone: '9876543211', licenseNumber: 'DL-1420110012346', managedLocationId: '1', shiftHours: '18:00 - 03:00', performance: 4.5 },
  { id: 'd3', name: 'Suresh Kumar', email: 'suresh@smartpark.com', phone: '9876543212', licenseNumber: 'DL-1420110012347', managedLocationId: '2', shiftHours: '09:00 - 18:00', performance: 4.9 },
];

export const DEFAULT_VALET_ASSIGNMENTS: ValetAssignment[] = [
  {
    id: 'v1',
    customer_id: 'u1',
    customer_name: 'Amit Sharma',
    vehicle_details: 'Honda City (MH02AB1234)',
    type: 'park',
    status: 'pending',
    location: 'Phoenix Mall Entrance',
    timestamp: new Date().toISOString(),
  },
];

export interface StoredWalletState {
  balance: number;
  transactions: WalletTransaction[];
}

export const DEFAULT_WALLET: StoredWalletState = {
  balance: 250,
  transactions: [
    {
      id: 'wt-1',
      title: 'Wallet Top-up',
      amount: 500,
      type: 'credit',
      date: new Date(Date.now() - 86400000).toISOString(),
    },
    {
      id: 'wt-2',
      title: 'Phoenix Mall Parking (Slot A2)',
      amount: 250,
      type: 'debit',
      date: new Date(Date.now() - 43200000).toISOString(),
    },
  ],
};
