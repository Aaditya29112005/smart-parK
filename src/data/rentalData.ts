import { RentalListing, RentalHost, RentalReview, RentalBooking, RentalDispute, HostEarningsSummary } from '@/types/rental';

export const INITIAL_HOSTS: RentalHost[] = [
  {
    id: 'host-1',
    name: 'Rajesh Sharma',
    email: 'rajesh.sharma@example.com',
    phone: '+91 98765 43210',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    hostType: 'homeowner',
    verificationStatus: 'verified',
    joinedDate: '2024-03-15',
    responseRatePercent: 99,
    responseTimeText: 'Within 10 mins',
    rating: 4.9,
    reviewsCount: 84,
    totalRentalsCompleted: 142,
    subscriptionTier: 'pro',
    bankDetailsConfigured: true,
  },
  {
    id: 'host-2',
    name: 'Priya Kulkarni',
    email: 'priya.k@example.com',
    phone: '+91 98123 76543',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80',
    hostType: 'commercial',
    verificationStatus: 'verified',
    joinedDate: '2024-01-10',
    responseRatePercent: 97,
    responseTimeText: 'Within 30 mins',
    rating: 4.8,
    reviewsCount: 126,
    totalRentalsCompleted: 310,
    subscriptionTier: 'business',
    bankDetailsConfigured: true,
  },
  {
    id: 'host-3',
    name: 'Vikram Sengupta',
    email: 'vikram.s@example.com',
    phone: '+91 97711 22334',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    hostType: 'office',
    verificationStatus: 'pending',
    joinedDate: '2024-08-01',
    responseRatePercent: 92,
    responseTimeText: 'Within 1 hour',
    rating: 4.7,
    reviewsCount: 19,
    totalRentalsCompleted: 28,
    subscriptionTier: 'free',
    bankDetailsConfigured: true,
  }
];

export const INITIAL_RENTAL_LISTINGS: RentalListing[] = [
  {
    id: 'rent-101',
    title: 'Gated Villa Driveway & Covered Bay — Indiranagar',
    description: 'Spacious, secure private driveway with 24/7 CCTV surveillance, night lighting, and dedicated EV Charging point (7.4 kW AC). 3 mins walk from 100ft Road Metro Station.',
    hostId: 'host-1',
    host: INITIAL_HOSTS[0],
    address: '12th Main Road, HAL 2nd Stage, Indiranagar',
    buildingName: 'Sharma Villa',
    city: 'Bengaluru',
    pincode: '560038',
    landmark: 'Behind Toit Brewpub, Indiranagar',
    coordinates: { lat: 12.9784, lng: 77.6408 },
    calculatedAreaSqFt: 450,
    estimatedCapacity: 2,
    vehicleTypes: ['car', 'suv', 'ev', 'bike'],
    parkingType: 'private_driveway',
    features: ['cctv', 'ev_charging', 'lighting', 'access_24_7', 'covered_parking'],
    images: [
      'https://images.unsplash.com/photo-1590674899484-d5640e854abe?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1506521781263-d8422e82f27a?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1570129477492-45c003edd2be?w=800&auto=format&fit=crop&q=80'
    ],
    panorama360Url: 'https://cdn.pannellum.org/2.5/pannellum.htm#panorama=https%3A%2F%2Fpannellum.org%2Fimages%2Falma.jpg&autoLoad=true',
    pricing: {
      hourlyRate: 40,
      dailyRate: 250,
      weeklyRate: 1500,
      monthlyRate: 4500,
      weekendMultiplier: 1.2,
      peakHourMultiplier: 1.3,
      longTermDiscountPercent: 15
    },
    availability: {
      availableDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      availableHoursStart: '00:00',
      availableHoursEnd: '23:59',
      minDurationHours: 1,
      maxDurationDays: 30,
      advanceBookingDaysWindow: 60,
      cancellationPolicy: 'flexible'
    },
    isMonthlyEligible: true,
    isSmartParkRecommended: true,
    status: 'active',
    createdAt: '2024-04-01'
  },
  {
    id: 'rent-102',
    title: 'Phoenix Marketcity Concert & Weekend Reserve Spot',
    description: 'Commercial basement parking spot with automated boom barrier access, 24/7 security guard, and valet option. Ideal for shopping trips or concert venue parking.',
    hostId: 'host-2',
    host: INITIAL_HOSTS[1],
    address: 'Whitefield Main Road, Mahadevapura',
    buildingName: 'Phoenix Square Annex',
    city: 'Bengaluru',
    pincode: '560048',
    landmark: 'Adjacent to Phoenix Marketcity Main Entrance',
    coordinates: { lat: 12.9959, lng: 77.6964 },
    calculatedAreaSqFt: 600,
    estimatedCapacity: 3,
    vehicleTypes: ['car', 'suv', 'ev', 'bike'],
    parkingType: 'basement',
    features: ['cctv', 'security_guard', 'valet', 'access_24_7', 'lighting', 'wheelchair'],
    images: [
      'https://images.unsplash.com/photo-1506521781263-d8422e82f27a?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1590674899484-d5640e854abe?w=800&auto=format&fit=crop&q=80'
    ],
    pricing: {
      hourlyRate: 50,
      dailyRate: 350,
      weeklyRate: 2000,
      monthlyRate: 6000,
      eventFlatRate: 300
    },
    availability: {
      availableDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      availableHoursStart: '06:00',
      availableHoursEnd: '23:30',
      minDurationHours: 2,
      maxDurationDays: 14,
      advanceBookingDaysWindow: 30,
      cancellationPolicy: 'moderate'
    },
    isEventParking: true,
    eventName: 'Sunburn Music Arena Festival 2026',
    eventVenueDistanceMeters: 250,
    isSmartParkRecommended: true,
    status: 'active',
    createdAt: '2024-02-15'
  },
  {
    id: 'rent-103',
    title: 'Koramangala 5th Block Tech Park Executive Covered Slot',
    description: 'Underground office parking bay available for monthly or daily commuter rental. Highly secured with RFID entry and CCTV monitoring.',
    hostId: 'host-3',
    host: INITIAL_HOSTS[2],
    address: '80 Feet Road, 5th Block, Koramangala',
    buildingName: 'Venguard Tech Tower',
    city: 'Bengaluru',
    pincode: '560095',
    landmark: 'Opposite Sony World Signal',
    coordinates: { lat: 12.9345, lng: 77.6245 },
    calculatedAreaSqFt: 350,
    estimatedCapacity: 2,
    vehicleTypes: ['car', 'bike', 'ev'],
    parkingType: 'covered',
    features: ['cctv', 'security_guard', 'access_24_7', 'ev_charging'],
    images: [
      'https://images.unsplash.com/photo-1570129477492-45c003edd2be?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1590674899484-d5640e854abe?w=800&auto=format&fit=crop&q=80'
    ],
    pricing: {
      hourlyRate: 35,
      dailyRate: 220,
      weeklyRate: 1300,
      monthlyRate: 3800,
      longTermDiscountPercent: 20
    },
    availability: {
      availableDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
      availableHoursStart: '08:00',
      availableHoursEnd: '20:00',
      minDurationHours: 4,
      maxDurationDays: 90,
      advanceBookingDaysWindow: 90,
      cancellationPolicy: 'strict'
    },
    isMonthlyEligible: true,
    isSmartParkRecommended: false,
    status: 'active',
    createdAt: '2024-05-10'
  },
  {
    id: 'rent-104',
    title: 'Kempegowda Airport VIP Long-Term Shade Deck',
    description: 'Dedicated covered parking space 10 mins shuttle distance from Devanahalli Airport Terminal 1 & 2. Includes complimentary pressure car wash on 3+ day stays.',
    hostId: 'host-1',
    host: INITIAL_HOSTS[0],
    address: 'Devanahalli Airport Link Road',
    buildingName: 'Airport Transit Hub Park',
    city: 'Bengaluru',
    pincode: '560300',
    landmark: 'Near Airport Toll Plaza',
    coordinates: { lat: 13.1986, lng: 77.7066 },
    calculatedAreaSqFt: 500,
    estimatedCapacity: 4,
    vehicleTypes: ['car', 'suv', 'ev'],
    parkingType: 'covered',
    features: ['cctv', 'security_guard', 'car_wash', 'access_24_7', 'lighting', 'ev_charging'],
    images: [
      'https://images.unsplash.com/photo-1506521781263-d8422e82f27a?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1590674899484-d5640e854abe?w=800&auto=format&fit=crop&q=80'
    ],
    pricing: {
      hourlyRate: 60,
      dailyRate: 300,
      weeklyRate: 1800,
      monthlyRate: 5000,
      longTermDiscountPercent: 25
    },
    availability: {
      availableDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      availableHoursStart: '00:00',
      availableHoursEnd: '23:59',
      minDurationHours: 12,
      maxDurationDays: 60,
      advanceBookingDaysWindow: 120,
      cancellationPolicy: 'moderate'
    },
    isMonthlyEligible: true,
    isSmartParkRecommended: true,
    status: 'active',
    createdAt: '2024-06-01'
  }
];

export const INITIAL_REVIEWS: RentalReview[] = [
  {
    id: 'rev-1',
    listingId: 'rent-101',
    userId: 'usr-88',
    userName: 'Ananya Roy',
    userAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80',
    rating: 5,
    locationAccuracyRating: 5,
    qualityRating: 5,
    securityRating: 5,
    hostRating: 5,
    comment: 'Super easy access! Rajesh uncle was extremely polite and guided me to the slot. The EV charger worked perfectly for my Nexon EV.',
    date: '2026-08-20',
    hostReply: 'Thank you Ananya! Always welcome anytime.'
  },
  {
    id: 'rev-2',
    listingId: 'rent-101',
    userId: 'usr-42',
    userName: 'Karthik Raja',
    rating: 4.8,
    locationAccuracyRating: 5,
    qualityRating: 4.5,
    securityRating: 5,
    hostRating: 5,
    comment: 'Great spot in Indiranagar! Parking near 100ft road is impossible on weekends so booking this in advance saved my evening.',
    date: '2026-08-14'
  }
];

export const INITIAL_BOOKINGS: RentalBooking[] = [
  {
    id: 'bk-901',
    bookingCode: 'SP-RENT-8841',
    listingId: 'rent-101',
    listing: INITIAL_RENTAL_LISTINGS[0],
    userId: 'user-curr',
    userName: 'Aaditya M.',
    userPhone: '+91 99887 76655',
    userEmail: 'user@smartpark.com',
    vehicleNumber: 'KA-01-MJ-9920',
    vehicleType: 'car',
    slotNumber: 'Bay #A1',
    startTime: '2026-09-07T10:00:00.000Z',
    endTime: '2026-09-07T18:00:00.000Z',
    durationHours: 8,
    parkingBaseAmount: 320,
    platformFeeAmount: 32,
    taxAmount: 18,
    totalAmount: 370,
    hostEarningsAmount: 288,
    status: 'confirmed',
    paymentStatus: 'paid',
    qrCodeValue: 'SMARTPARK_RENT_8841_KA01MJ9920_INDIRANAGAR',
    createdAt: '2026-09-06T15:30:00.000Z'
  }
];

export const INITIAL_HOST_EARNINGS: HostEarningsSummary = {
  grossEarnings: 42800,
  platformCommission: 4280,
  netEarnings: 38520,
  pendingSettlement: 3450,
  paidEarnings: 35070,
  thisMonthEarnings: 12400,
  activeRentalsCount: 3,
  upcomingBookingsCount: 8,
  occupancyRatePercent: 86
};
