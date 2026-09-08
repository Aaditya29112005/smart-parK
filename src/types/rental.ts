export type RentalVehicleType = 'car' | 'bike' | 'suv' | 'ev' | 'truck';

export type RentalParkingType = 
  | 'covered' 
  | 'open' 
  | 'basement' 
  | 'garage' 
  | 'private_driveway' 
  | 'commercial' 
  | 'residential' 
  | 'street_authorized';

export type RentalFeature = 
  | 'cctv' 
  | 'security_guard' 
  | 'ev_charging' 
  | 'covered_parking' 
  | 'lighting' 
  | 'access_24_7' 
  | 'valet' 
  | 'car_wash' 
  | 'wheelchair';

export type HostVerificationStatus = 'verified' | 'pending' | 'rejected' | 'unverified';

export type HostSubscriptionTier = 'free' | 'pro' | 'business' | 'enterprise';

export interface PolygonPoint {
  lat: number;
  lng: number;
}

export interface PricingEngine {
  hourlyRate: number; // ₹ / hour
  dailyRate: number; // ₹ / day
  weeklyRate: number; // ₹ / week
  monthlyRate: number; // ₹ / month
  weekendMultiplier?: number; // e.g. 1.25x
  peakHourMultiplier?: number; // e.g. 1.5x
  eventFlatRate?: number; // ₹ / event
  longTermDiscountPercent?: number; // e.g. 15%
}

export interface AvailabilityRule {
  availableDays: ('Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun')[];
  availableHoursStart: string; // "00:00"
  availableHoursEnd: string; // "23:59"
  minDurationHours: number;
  maxDurationDays: number;
  advanceBookingDaysWindow: number;
  cancellationPolicy: 'flexible' | 'moderate' | 'strict';
}

export interface RentalReview {
  id: string;
  listingId: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  rating: number; // 1-5
  locationAccuracyRating: number;
  qualityRating: number;
  securityRating: number;
  hostRating: number;
  comment: string;
  date: string;
  hostReply?: string;
}

export interface RentalHost {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatar: string;
  hostType: 'homeowner' | 'apartment' | 'shop_owner' | 'office' | 'commercial' | 'lot_owner' | 'property_manager' | 'business';
  verificationStatus: HostVerificationStatus;
  joinedDate: string;
  responseRatePercent: number; // e.g. 98%
  responseTimeText: string; // e.g. "Within 15 mins"
  rating: number;
  reviewsCount: number;
  totalRentalsCompleted: number;
  subscriptionTier: HostSubscriptionTier;
  bankDetailsConfigured: boolean;
}

export interface RentalListing {
  id: string;
  title: string;
  description: string;
  hostId: string;
  host: RentalHost;
  address: string;
  buildingName?: string;
  city: 'Bengaluru' | 'Pune' | 'Mumbai' | 'Delhi';
  pincode: string;
  landmark: string;
  coordinates: { lat: number; lng: number };
  boundaryPoints?: PolygonPoint[];
  calculatedAreaSqFt?: number;
  estimatedCapacity?: number;
  blueprintImageUrl?: string;
  
  vehicleTypes: RentalVehicleType[];
  parkingType: RentalParkingType;
  features: RentalFeature[];
  
  images: string[];
  panorama360Url?: string;
  
  pricing: PricingEngine;
  availability: AvailabilityRule;
  blockedDates?: string[]; // YYYY-MM-DD
  
  isEventParking?: boolean;
  eventName?: string;
  eventVenueDistanceMeters?: number;
  isMonthlyEligible?: boolean;
  isSmartParkRecommended?: boolean;
  
  status: 'active' | 'paused' | 'pending_approval' | 'rejected';
  createdAt: string;
}

export type RentalBookingStatus = 'pending' | 'confirmed' | 'active' | 'completed' | 'cancelled' | 'disputed';

export interface RentalBooking {
  id: string;
  bookingCode: string;
  listingId: string;
  listing: RentalListing;
  userId: string;
  userName: string;
  userPhone: string;
  userEmail: string;
  vehicleNumber: string;
  vehicleType: RentalVehicleType;
  slotNumber: string;
  
  startTime: string; // ISO String
  endTime: string; // ISO String
  durationHours: number;
  
  parkingBaseAmount: number;
  platformFeeAmount: number;
  taxAmount: number;
  totalAmount: number;
  
  hostEarningsAmount: number; // base - platform fee
  
  status: RentalBookingStatus;
  paymentStatus: 'paid' | 'pending' | 'refunded';
  qrCodeValue: string;
  createdAt: string;
}

export interface RentalDispute {
  id: string;
  bookingId: string;
  reportedBy: 'customer' | 'host';
  userId: string;
  userName: string;
  reason: 'incorrect_location' | 'space_occupied' | 'host_no_show' | 'property_damaged' | 'overcharge' | 'other';
  description: string;
  status: 'open' | 'under_review' | 'resolved' | 'dismissed';
  resolutionNotes?: string;
  createdAt: string;
}

export interface HostEarningsSummary {
  grossEarnings: number;
  platformCommission: number;
  netEarnings: number;
  pendingSettlement: number;
  paidEarnings: number;
  thisMonthEarnings: number;
  activeRentalsCount: number;
  upcomingBookingsCount: number;
  occupancyRatePercent: number;
}
