import bengaluruJson from './bengaluruLocations.json';

export interface ParkingLocation {
    id: string;
    name: string;
    address: string;
    city: string;
    coordinates: { lat: number; lng: number };
    distance: number; // km from user
    pricing: {
        hourly: number;
        daily: number;
        monthly: number;
    };
    amenities: {
        evCharging: boolean;
        covered: boolean;
        security: boolean;
        wheelchairAccess: boolean;
        valet: boolean;
        overnight: boolean;
    };
    availability: {
        total: number;
        available: number;
    };
    rating: number;
    image: string;
    type: 'garage' | 'street' | 'lot';
    
    // Extended fields for Module 1 & 11
    pincode: string;
    landmark?: string;
    nearbyPlaces?: string[];
    heightRestriction?: string;
    valetDropPoint?: string;
    pickupPoint?: string;
    accessibleEntrance?: string;
    isClosed?: boolean;
    isFullyBooked?: boolean;
    operatingHours?: string;
    indoorMapAvailable?: boolean;
    floors?: {
        name: string;
        zones: { name: string; availableSlots: number; totalSlots: number; isEV: boolean; isAccessible: boolean }[];
    }[];
}

export const BENGALURU_PARKING_LOCATIONS: ParkingLocation[] = bengaluruJson as ParkingLocation[];

export const PUNE_PARKING_LOCATIONS: ParkingLocation[] = [
    {
        id: 'loc-1',
        name: 'Phoenix Market City Parking',
        address: 'Viman Nagar, Pune',
        city: 'Pune',
        coordinates: { lat: 18.5679, lng: 73.9143 },
        distance: 1.2,
        pricing: { hourly: 40, daily: 300, monthly: 5000 },
        amenities: {
            evCharging: true,
            covered: true,
            security: true,
            wheelchairAccess: true,
            valet: true,
            overnight: true,
        },
        availability: { total: 500, available: 45 },
        rating: 4.5,
        image: 'https://images.unsplash.com/photo-1590674899484-d5640e854abe?q=80&w=2667&auto=format&fit=crop',
        type: 'garage',
        pincode: '411014',
        landmark: 'Near Viman Nagar Flyover',
        nearbyPlaces: ['Starbucks', 'Westside Mall', 'Phoenix Plaza'],
        heightRestriction: '2.4 meters',
        valetDropPoint: 'Main Mall Portico',
        pickupPoint: 'Basement 1 Zone A Escalator Lift Lobby',
        accessibleEntrance: 'East Lift Lobby Gate 2',
        operatingHours: '09:00 - 23:00',
        isClosed: false,
        isFullyBooked: false,
        indoorMapAvailable: true,
        floors: [
            {
                name: 'Basement 1',
                zones: [
                    { name: 'Zone A', availableSlots: 10, totalSlots: 50, isEV: true, isAccessible: true },
                    { name: 'Zone B', availableSlots: 15, totalSlots: 50, isEV: false, isAccessible: false },
                ]
            },
            {
                name: 'Basement 2',
                zones: [
                    { name: 'Zone C', availableSlots: 8, totalSlots: 50, isEV: false, isAccessible: false },
                    { name: 'Zone D', availableSlots: 12, totalSlots: 50, isEV: true, isAccessible: true },
                ]
            }
        ]
    },
    {
        id: 'loc-2',
        name: 'Seasons Mall Parking',
        address: 'Hadapsar, Pune',
        city: 'Pune',
        coordinates: { lat: 18.5018, lng: 73.9263 },
        distance: 3.5,
        pricing: { hourly: 30, daily: 250, monthly: 4000 },
        amenities: {
            evCharging: false,
            covered: true,
            security: true,
            wheelchairAccess: true,
            valet: false,
            overnight: true,
        },
        availability: { total: 300, available: 12 },
        rating: 4.2,
        image: 'https://images.unsplash.com/photo-1573348722427-f1d6819fdf98?q=80&w=2574&auto=format&fit=crop',
        type: 'garage',
        pincode: '411028',
        landmark: 'Magarpatta City Main Gate',
        nearbyPlaces: ['Amanora Town Centre', 'Cybercity Magarpatta', 'Decathlon Hadapsar'],
        heightRestriction: '2.2 meters',
        valetDropPoint: 'Main Entrance Portico',
        pickupPoint: 'Ground Floor Parking Exit Gate 1',
        accessibleEntrance: 'Main Lobby Lift Section',
        operatingHours: '10:00 - 23:00',
        isClosed: false,
        isFullyBooked: false,
        indoorMapAvailable: true,
        floors: [
            {
                name: 'Floor 1',
                zones: [
                    { name: 'Zone A', availableSlots: 5, totalSlots: 100, isEV: false, isAccessible: true },
                    { name: 'Zone B', availableSlots: 7, totalSlots: 100, isEV: false, isAccessible: false },
                ]
            }
        ]
    },
    {
        id: 'loc-3',
        name: 'Koregaon Park Street Parking',
        address: 'Koregaon Park, Lane 7, Pune',
        city: 'Pune',
        coordinates: { lat: 18.5362, lng: 73.8958 },
        distance: 2.1,
        pricing: { hourly: 20, daily: 150, monthly: 2500 },
        amenities: {
            evCharging: false,
            covered: false,
            security: false,
            wheelchairAccess: false,
            valet: false,
            overnight: false,
        },
        availability: { total: 50, available: 8 },
        rating: 3.8,
        image: 'https://images.unsplash.com/photo-1506521781263-d8422e82f27a?q=80&w=2670&auto=format&fit=crop',
        type: 'street',
        pincode: '411001',
        landmark: 'Opposite German Bakery',
        nearbyPlaces: ['Osho Ashram', 'Burgers Restaurant', 'Kalyani Nagar Bridge'],
        heightRestriction: 'No Limit (Open Street)',
        valetDropPoint: 'N/A',
        pickupPoint: 'On-street Point Lane 7',
        accessibleEntrance: 'N/A',
        operatingHours: '08:00 - 22:00',
        isClosed: false,
        isFullyBooked: false,
        indoorMapAvailable: false
    },
    {
        id: 'loc-4',
        name: 'Pune Airport Parking (P1)',
        address: 'Lohegaon, Pune',
        city: 'Pune',
        coordinates: { lat: 18.5821, lng: 73.9197 },
        distance: 5.0,
        pricing: { hourly: 60, daily: 500, monthly: 8000 },
        amenities: {
            evCharging: true,
            covered: true,
            security: true,
            wheelchairAccess: true,
            valet: true,
            overnight: true,
        },
        availability: { total: 1000, available: 150 },
        rating: 4.8,
        image: 'https://images.unsplash.com/photo-1470224114660-3f6686c562eb?q=80&w=2608&auto=format&fit=crop',
        type: 'garage',
        pincode: '411032',
        landmark: 'Terminal 1 Departure Gate',
        nearbyPlaces: ['Airport Terminal Building', 'Weikfield IT Park', 'Symbiosis College'],
        heightRestriction: '2.6 meters',
        valetDropPoint: 'Arrival Gate 4 Valet Counter',
        pickupPoint: 'Multi-Level Car Parking Level 2 Elevators',
        accessibleEntrance: 'Wheelchair Ramp Lane A',
        operatingHours: '24/7',
        isClosed: false,
        isFullyBooked: false,
        indoorMapAvailable: true,
        floors: [
            {
                name: 'Level 1',
                zones: [
                    { name: 'Zone A (EV)', availableSlots: 40, totalSlots: 200, isEV: true, isAccessible: true },
                    { name: 'Zone B', availableSlots: 50, totalSlots: 300, isEV: false, isAccessible: false },
                ]
            },
            {
                name: 'Level 2',
                zones: [
                    { name: 'Zone C', availableSlots: 30, totalSlots: 250, isEV: false, isAccessible: false },
                    { name: 'Zone D', availableSlots: 30, totalSlots: 250, isEV: true, isAccessible: true },
                ]
            }
        ]
    },
    {
        id: 'loc-5',
        name: 'Ruby Hall Clinic Parking (Hospital)',
        address: 'Sassoon Road, Pune',
        city: 'Pune',
        coordinates: { lat: 18.5323, lng: 73.8785 },
        distance: 4.5,
        pricing: { hourly: 25, daily: 200, monthly: 3500 },
        amenities: {
            evCharging: false,
            covered: true,
            security: true,
            wheelchairAccess: true,
            valet: true,
            overnight: true,
        },
        availability: { total: 150, available: 0 },
        rating: 4.1,
        image: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?q=80&w=2653&auto=format&fit=crop',
        type: 'lot',
        pincode: '411001',
        landmark: 'Near Pune Railway Station',
        nearbyPlaces: ['Ruby Hall Clinic', 'Jehangir Hospital', 'Wadia College'],
        heightRestriction: '2.1 meters',
        valetDropPoint: 'Emergency Entrance Portico',
        pickupPoint: 'Basement Exit Ramp',
        accessibleEntrance: 'Main Lobby Lift',
        operatingHours: '24/7',
        isClosed: false,
        isFullyBooked: true, // Fully Booked Status
        indoorMapAvailable: false
    },
    {
        id: 'loc-6',
        name: 'Pune Railway Station Multi-Level Lot',
        address: 'Station Road, Pune',
        city: 'Pune',
        coordinates: { lat: 18.5289, lng: 73.8744 },
        distance: 4.2,
        pricing: { hourly: 30, daily: 250, monthly: 3800 },
        amenities: {
            evCharging: true,
            covered: true,
            security: true,
            wheelchairAccess: true,
            valet: false,
            overnight: true,
        },
        availability: { total: 350, available: 65 },
        rating: 3.9,
        image: 'https://images.unsplash.com/photo-1604063155787-8fbaf5cde9b7?q=80&w=2574&auto=format&fit=crop',
        type: 'garage',
        pincode: '411001',
        landmark: 'Pune Junction Platform 1 Entrance',
        nearbyPlaces: ['SST Terminal', 'Central Post Office Pune', 'Sheraton Grand Hotel'],
        heightRestriction: '2.5 meters',
        valetDropPoint: 'VIP Parking Zone Platform 1',
        pickupPoint: 'Level 1 Passenger Exit Way',
        accessibleEntrance: 'North Ramp Platform 1',
        operatingHours: '24/7',
        isClosed: false,
        isFullyBooked: false,
        indoorMapAvailable: true,
        floors: [
            {
                name: 'Floor 1',
                zones: [
                    { name: 'Zone East', availableSlots: 25, totalSlots: 150, isEV: true, isAccessible: true },
                    { name: 'Zone West', availableSlots: 40, totalSlots: 200, isEV: false, isAccessible: false },
                ]
            }
        ]
    },
    {
        id: 'loc-7',
        name: 'Inorbit Mall Closed Lot',
        address: 'Nagar Road, Wadgaon Sheri, Pune',
        city: 'Pune',
        coordinates: { lat: 18.5615, lng: 73.9189 },
        distance: 1.8,
        pricing: { hourly: 35, daily: 280, monthly: 4000 },
        amenities: {
            evCharging: true,
            covered: true,
            security: true,
            wheelchairAccess: true,
            valet: true,
            overnight: true,
        },
        availability: { total: 200, available: 0 },
        rating: 4.0,
        image: 'https://images.unsplash.com/photo-1573348722427-f1d6819fdf98?q=80&w=2574&auto=format&fit=crop',
        type: 'garage',
        pincode: '411014',
        landmark: 'Opposite Lunkad Towers',
        nearbyPlaces: ['Inorbit Mall', 'WNS office', 'Giga Space IT Park'],
        heightRestriction: '2.3 meters',
        valetDropPoint: 'N/A',
        pickupPoint: 'N/A',
        accessibleEntrance: 'N/A',
        operatingHours: 'Closed for Renovation',
        isClosed: true, // Closed Status
        isFullyBooked: false,
        indoorMapAvailable: false
    }
];

export const MOCK_PARKING_LOCATIONS: ParkingLocation[] = [
    ...BENGALURU_PARKING_LOCATIONS,
    ...PUNE_PARKING_LOCATIONS
];

