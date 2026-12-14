import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, Polyline, Circle } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { Button } from '@/components/ui/button';
import { PopularTimesChart } from '@/components/parking/PopularTimesChart';
import { ParkingLocation } from './MapboxMap'; // Re-using interface
import { estimateRouteMetrics } from '@/lib/aiRecommendation';

// Fix for default marker icons in React Leaflet
// @ts-ignore
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom parking icon
const parkingIcon = new L.Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
});

// Custom selected icon
const selectedIcon = new L.Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-violet.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
});

// User location icon
const userIcon = new L.Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
});


interface LeafletMapProps {
    locations: ParkingLocation[];
    selectedLocationId: string | null;
    onLocationSelect: (id: string | null) => void;
    userLocation: [number, number] | null;
    onBook: (location: ParkingLocation) => void;
    onStreetView?: (location: ParkingLocation) => void;
    showHeatmap?: boolean;
    demandWeights?: Record<string, number>;
}

// Component to handle map movement only when target coordinates actually change
function MapUpdater({ center, zoom }: { center: [number, number] | null, zoom: number }) {
    const map = useMap();
    const lastCenterRef = React.useRef<string>('');
    const lat = center?.[0];
    const lng = center?.[1];

    useEffect(() => {
        if (lat !== undefined && lng !== undefined) {
            const key = `${lat.toFixed(4)},${lng.toFixed(4)},${zoom}`;
            if (lastCenterRef.current !== key) {
                lastCenterRef.current = key;
                map.flyTo([lat, lng], zoom, {
                    duration: 1.5
                });
            }
        }
    }, [lat, lng, zoom, map]);
    return null;
}

export function LeafletMap({
    locations,
    selectedLocationId,
    onLocationSelect,
    userLocation,
    onBook,
    onStreetView,
    showHeatmap = false,
    demandWeights = {}
}: LeafletMapProps) {
    const [tileStyle, setTileStyle] = React.useState<'satellite' | 'street' | 'dark'>('satellite');
    const defaultPosition: [number, number] = [18.5204, 73.8567]; // Pune
    const center = userLocation ? [userLocation[0], userLocation[1]] as [number, number] : defaultPosition;

    const tileUrls = {
        satellite: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
        street: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
        dark: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
    };

    // Compute optimal curved route waypoints and ETA to selected location
    const selectedLocProxy = locations.find(l => l.id === selectedLocationId);
    const activeRoute = userLocation && selectedLocProxy
        ? estimateRouteMetrics(
            userLocation,
            selectedLocProxy.coordinates.lat,
            selectedLocProxy.coordinates.lng,
            selectedLocProxy.distance
        )
        : null;


    return (
        <div className={`w-full h-full relative z-0 ${tileStyle === 'dark' ? 'bg-[#0b101b]' : 'bg-slate-100'}`}>
            {/* Map Style Selector Overlay: Satellite -> Map -> Dark */}
            <div className="absolute top-28 md:top-4 left-4 z-[900] bg-slate-900/90 backdrop-blur-md border border-white/15 rounded-2xl p-1 flex gap-1 shadow-xl">
                <button
                    type="button"
                    onClick={() => setTileStyle('satellite')}
                    className={`px-3 py-1.5 rounded-xl text-[11px] font-bold uppercase tracking-wide transition-all ${tileStyle === 'satellite' ? 'bg-primary text-white shadow-sm' : 'text-slate-300 hover:text-white'}`}
                >
                    Satellite
                </button>
                <button
                    type="button"
                    onClick={() => setTileStyle('street')}
                    className={`px-3 py-1.5 rounded-xl text-[11px] font-bold uppercase tracking-wide transition-all ${tileStyle === 'street' ? 'bg-primary text-white shadow-sm' : 'text-slate-300 hover:text-white'}`}
                >
                    Map
                </button>
                <button
                    type="button"
                    onClick={() => setTileStyle('dark')}
                    className={`px-3 py-1.5 rounded-xl text-[11px] font-bold uppercase tracking-wide transition-all ${tileStyle === 'dark' ? 'bg-primary text-white shadow-sm' : 'text-slate-300 hover:text-white'}`}
                >
                    Dark
                </button>
            </div>

            <MapContainer
                center={center}
                zoom={15}
                style={{ width: '100%', height: '100%' }}
                zoomControl={false}
            >
                <MapUpdater
                    center={
                        selectedLocationId
                            ? [
                                locations.find(l => l.id === selectedLocationId)?.coordinates.lat || center[0],
                                locations.find(l => l.id === selectedLocationId)?.coordinates.lng || center[1]
                            ] as [number, number]
                            : (userLocation ? [userLocation[0], userLocation[1]] : null)
                    }
                    zoom={selectedLocationId ? 17 : 15}
                />

                {/* Map Tiles */}
                <TileLayer
                    key={tileStyle}
                    attribution={tileStyle === 'satellite' ? '&copy; Esri World Imagery' : '&copy; OpenStreetMap contributors'}
                    url={tileUrls[tileStyle]}
                    className={tileStyle === 'dark' ? 'dark-osm-tiles' : ''}
                />

                {/* AI Best Route Navigation Path */}
                {activeRoute && (
                    <>
                        <Polyline
                            positions={activeRoute.waypoints}
                            pathOptions={{ color: '#1668FF', weight: 7, opacity: 0.28 }}
                        />
                        <Polyline
                            positions={activeRoute.waypoints}
                            pathOptions={{ color: '#1668FF', weight: 3.5, opacity: 0.95, dashArray: '8 6' }}
                        />
                    </>
                )}

                {/* User Location */}
                {userLocation && (
                    <Marker position={[userLocation[0], userLocation[1]]} icon={userIcon}>
                        <Popup>You are here</Popup>
                    </Marker>
                )}

                {/* Heatmap Layer */}
                {showHeatmap && locations.map(loc => {
                    const weight = demandWeights[loc.id] || 0.1;
                    return (
                        <React.Fragment key={`heatmap-${loc.id}`}>
                            <Circle
                                center={[loc.coordinates.lat, loc.coordinates.lng]}
                                radius={200 * weight + 50}
                                pathOptions={{
                                    fillColor: weight > 0.7 ? '#ef4444' : weight > 0.4 ? '#f97316' : '#eab308',
                                    fillOpacity: 0.2,
                                    stroke: false
                                }}
                            />
                            <Circle
                                center={[loc.coordinates.lat, loc.coordinates.lng]}
                                radius={100 * weight + 20}
                                pathOptions={{
                                    fillColor: weight > 0.7 ? '#ef4444' : weight > 0.4 ? '#f97316' : '#eab308',
                                    fillOpacity: 0.4,
                                    stroke: false
                                }}
                            />
                        </React.Fragment>
                    );
                })}

                {/* Parking Locations */}
                {locations.map(loc => (
                    <Marker
                        key={loc.id}
                        position={[loc.coordinates.lat, loc.coordinates.lng]}
                        icon={selectedLocationId === loc.id ? selectedIcon : parkingIcon}
                        eventHandlers={{
                            click: () => onLocationSelect(loc.id),
                        }}
                    >
                        {selectedLocationId === loc.id && (
                            <Popup
                                eventHandlers={{
                                    remove: () => onLocationSelect(null)
                                }}
                                className="custom-popup"
                            >
                                <div className="min-w-[210px] p-1 text-foreground">
                                    <h3 className="font-bold text-base text-foreground">{loc.name}</h3>
                                    <p className="text-xs text-muted-foreground mb-2">{loc.address}</p>
                                    <div className="flex justify-between items-center mb-2">
                                        <span className="font-bold text-primary">₹{loc.pricing.hourly}/hr</span>
                                        <span className="text-xs bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 px-2 py-0.5 rounded font-semibold">{loc.availability.available} spots</span>
                                    </div>
                                    {activeRoute && (
                                        <p className="text-[11px] font-semibold text-primary mb-2">
                                            Best Route: {activeRoute.routeKm} km • {activeRoute.etaMinutes} min ({activeRoute.trafficLabel})
                                        </p>
                                    )}

                                    <PopularTimesChart />

                                    <div className="grid grid-cols-2 gap-2 mt-3">
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            className="w-full text-[10px] font-bold uppercase border-primary/30 text-primary hover:bg-primary/10"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                if (onStreetView) onStreetView(loc);
                                            }}
                                        >
                                            🌐 Street View
                                        </Button>
                                        <Button
                                            size="sm"
                                            className="w-full text-[10px] font-bold uppercase"
                                            onClick={(e) => {
                                                e.stopPropagation(); // prevent map click
                                                onBook(loc);
                                            }}
                                        >
                                            Book Now
                                        </Button>
                                    </div>
                                </div>
                            </Popup>
                        )}
                    </Marker>
                ))}
            </MapContainer>
        </div>
    );
}

