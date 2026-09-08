import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Compass, ExternalLink, MapPin, Maximize2, RefreshCw, Eye, Globe } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ParkingLocation } from '@/data/parkingLocations';

interface StreetViewModalProps {
    isOpen: boolean;
    onClose: () => void;
    location: ParkingLocation | null;
}

export function StreetViewModal({ isOpen, onClose, location }: StreetViewModalProps) {
    const [viewMode, setViewMode] = useState<'street' | 'satellite' | 'hybrid' | 'panorama'>('street');
    const [headingAngle, setHeadingAngle] = useState<number>(0);
    const [isRotating, setIsRotating] = useState(false);

    if (!location) return null;

    const { lat, lng } = location.coordinates;

    // Reliable Google Maps Embed URLs with explicit lat/lng coordinates and zoom
    const googleStreetViewUrl = `https://maps.google.com/maps?q=${lat},${lng}&layer=c&cbll=${lat},${lng}&cbp=12,0,0,0,0&z=19&output=embed`;
    const satelliteUrl = `https://maps.google.com/maps?q=${lat},${lng}&t=k&z=19&ie=UTF8&iwloc=&output=embed`;
    const hybridUrl = `https://maps.google.com/maps?q=${lat},${lng}&t=h&z=18&ie=UTF8&iwloc=&output=embed`;
    
    // Interactive 360 Panorama viewer using Pannellum
    const panorama360Url = `https://cdn.pannellum.org/2.5/pannellum.htm#panorama=${encodeURIComponent(location.image)}&autoLoad=true`;

    // Direct native Google Maps Street View launch URL
    const googleMapsNativeUrl = `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${lat},${lng}`;

    const handleRotate = () => {
        setIsRotating(true);
        setHeadingAngle((prev) => (prev + 90) % 360);
        setTimeout(() => setIsRotating(false), 500);
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[99999] flex items-center justify-center p-3 sm:p-6">
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 bg-black/85 backdrop-blur-xl"
                        onClick={onClose}
                    />

                    {/* Modal Window */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 20 }}
                        transition={{ type: "spring", damping: 25, stiffness: 300 }}
                        className="relative w-full max-w-4xl bg-slate-950 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl flex flex-col h-[88vh] md:h-[82vh]"
                    >
                        {/* Header */}
                        <div className="p-4 sm:p-5 bg-slate-900/95 border-b border-slate-800 flex items-center justify-between flex-shrink-0">
                            <div className="flex items-center gap-3">
                                <div className="h-10 w-10 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary">
                                    <Globe className="w-5 h-5 animate-spin-slow" />
                                </div>
                                <div>
                                    <div className="flex items-center gap-2">
                                        <Badge className="bg-emerald-500/20 text-emerald-400 border-emerald-500/30 text-[10px] uppercase font-bold tracking-widest">
                                            Google Location & Street View
                                        </Badge>
                                        <Badge variant="outline" className="text-[10px] text-slate-400 border-slate-700">
                                            {lat.toFixed(4)}, {lng.toFixed(4)}
                                        </Badge>
                                    </div>
                                    <h2 className="text-lg font-black text-white leading-tight tracking-tight mt-0.5">
                                        {location.name}
                                    </h2>
                                </div>
                            </div>

                            <div className="flex items-center gap-2">
                                <a
                                    href={googleMapsNativeUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-primary text-white text-xs font-bold transition-all shadow-lg hover:bg-primary/90"
                                >
                                    <span>Launch Google Maps 360°</span>
                                    <ExternalLink className="w-3.5 h-3.5" />
                                </a>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={onClose}
                                    className="h-9 w-9 rounded-full bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white"
                                >
                                    <X className="w-5 h-5" />
                                </Button>
                            </div>
                        </div>

                        {/* Interactive Viewer Body */}
                        <div className="relative flex-1 bg-black overflow-hidden">
                            {viewMode === 'street' && (
                                <iframe
                                    key="street"
                                    title={`Google Street View - ${location.name}`}
                                    src={googleStreetViewUrl}
                                    className="w-full h-full border-0"
                                    allowFullScreen
                                    loading="lazy"
                                />
                            )}

                            {viewMode === 'satellite' && (
                                <iframe
                                    key="satellite"
                                    title={`Google Satellite 3D View - ${location.name}`}
                                    src={satelliteUrl}
                                    className="w-full h-full border-0"
                                    allowFullScreen
                                    loading="lazy"
                                />
                            )}

                            {viewMode === 'hybrid' && (
                                <iframe
                                    key="hybrid"
                                    title={`Google Hybrid View - ${location.name}`}
                                    src={hybridUrl}
                                    className="w-full h-full border-0"
                                    allowFullScreen
                                    loading="lazy"
                                />
                            )}

                            {viewMode === 'panorama' && (
                                <iframe
                                    key="panorama"
                                    title={`360° Interactive Street View - ${location.name}`}
                                    src={panorama360Url}
                                    className="w-full h-full border-0"
                                    allowFullScreen
                                    loading="lazy"
                                />
                            )}

                            {/* View Mode Toolbar */}
                            <div className="absolute top-4 left-4 z-20 flex flex-wrap items-center gap-1.5 sm:gap-2 bg-slate-900/90 backdrop-blur-md p-1.5 rounded-2xl border border-slate-800 shadow-2xl">
                                <Button
                                    size="sm"
                                    variant={viewMode === 'street' ? 'default' : 'ghost'}
                                    onClick={() => setViewMode('street')}
                                    className={`h-8 text-xs font-bold rounded-xl transition-all ${viewMode === 'street' ? 'bg-primary text-white shadow-md' : 'text-slate-300 hover:text-white hover:bg-slate-800'}`}
                                >
                                    <Globe className="w-3.5 h-3.5 mr-1.5 text-cyan-400" />
                                    Google Street View
                                </Button>
                                <Button
                                    size="sm"
                                    variant={viewMode === 'satellite' ? 'default' : 'ghost'}
                                    onClick={() => setViewMode('satellite')}
                                    className={`h-8 text-xs font-bold rounded-xl transition-all ${viewMode === 'satellite' ? 'bg-primary text-white shadow-md' : 'text-slate-300 hover:text-white hover:bg-slate-800'}`}
                                >
                                    <Eye className="w-3.5 h-3.5 mr-1.5 text-emerald-400" />
                                    3D Satellite
                                </Button>
                                <Button
                                    size="sm"
                                    variant={viewMode === 'hybrid' ? 'default' : 'ghost'}
                                    onClick={() => setViewMode('hybrid')}
                                    className={`h-8 text-xs font-bold rounded-xl transition-all ${viewMode === 'hybrid' ? 'bg-primary text-white shadow-md' : 'text-slate-300 hover:text-white hover:bg-slate-800'}`}
                                >
                                    <MapPin className="w-3.5 h-3.5 mr-1.5 text-indigo-400" />
                                    Hybrid Map
                                </Button>
                                <Button
                                    size="sm"
                                    variant={viewMode === 'panorama' ? 'default' : 'ghost'}
                                    onClick={() => setViewMode('panorama')}
                                    className={`h-8 text-xs font-bold rounded-xl transition-all ${viewMode === 'panorama' ? 'bg-primary text-white shadow-md' : 'text-slate-300 hover:text-white hover:bg-slate-800'}`}
                                >
                                    <Compass className="w-3.5 h-3.5 mr-1.5 text-amber-400" />
                                    360° Photo Sphere
                                </Button>
                            </div>

                            {/* 360 Rotation Control for Panorama */}
                            {viewMode === 'panorama' && (
                                <div className="absolute top-4 right-4 z-20">
                                    <Button
                                        size="sm"
                                        onClick={handleRotate}
                                        className="h-9 px-3 rounded-xl bg-slate-900/90 hover:bg-slate-800 text-white border border-slate-700 shadow-xl flex items-center gap-2 text-xs font-bold"
                                    >
                                        <RefreshCw className={`w-3.5 h-3.5 text-primary ${isRotating ? 'animate-spin' : ''}`} />
                                        <span>Rotate 360°</span>
                                    </Button>
                                </div>
                            )}

                            {/* Entrance Guidance Overlay */}
                            <div className="absolute bottom-4 left-4 right-4 z-20 bg-slate-900/95 backdrop-blur-md border border-slate-800 p-4 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-2xl">
                                <div className="flex items-center gap-3">
                                    <div className="h-10 w-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
                                        <Compass className="w-5 h-5 animate-pulse" />
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                                            Landmark Guidance & Entry Point
                                        </p>
                                        <p className="text-xs font-semibold text-slate-200 truncate max-w-md">
                                            {location.landmark ? `Adjacent to ${location.landmark}. ${location.address}` : location.address}
                                        </p>
                                    </div>
                                </div>

                                <a
                                    href={googleMapsNativeUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="w-full sm:w-auto text-center px-4 py-2.5 rounded-xl bg-primary hover:bg-primary/90 text-white text-xs font-bold transition-all shadow-lg flex items-center justify-center gap-2"
                                >
                                    <span>Open Official Google Street View</span>
                                    <Maximize2 className="w-3.5 h-3.5" />
                                </a>
                            </div>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}

