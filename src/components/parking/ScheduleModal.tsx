import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Calendar as CalendarIcon, Clock, Car, AlertCircle, XCircle, AlertTriangle } from 'lucide-react';
import { format, addHours, startOfDay } from 'date-fns';
import { useNavigate } from 'react-router-dom';
import { DayPicker } from 'react-day-picker';
import 'react-day-picker/dist/style.css';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useParking } from '@/contexts/ParkingContext';
import { ParkingLocation } from '@/data/parkingLocations';
import type { Booking } from '@/types/parking';
import { VEHICLE_RATES } from '@/types/parking';
import { useToast } from '@/hooks/use-toast';

interface ScheduleModalProps {
    isOpen: boolean;
    onClose: () => void;
    location: ParkingLocation;
}

export function ScheduleModal({ isOpen, onClose, location }: ScheduleModalProps) {
    const { user, vehicles, selectedVehicle, addBooking } = useParking();
    const { toast } = useToast();
    const navigate = useNavigate();

    // Default start time to next 30 min interval
    const getInitialTime = () => {
        const now = new Date();
        const rounded = new Date(Math.ceil(now.getTime() / (30 * 60 * 1000)) * (30 * 60 * 1000));
        return format(rounded, 'HH:mm');
    };

    const [date, setDate] = useState<Date>(new Date());
    const [startTime, setStartTime] = useState<string>(getInitialTime());
    const [duration, setDuration] = useState<number>(2);

    // Dynamic validations
    const isClosed = location?.isClosed === true;
    const isFullyBooked = location?.isFullyBooked === true || location?.availability?.available === 0;
    
    const [hours, minutes] = startTime.split(':').map(Number);
    const startDateTime = new Date(date);
    startDateTime.setHours(hours || 0, minutes || 0, 0, 0);
    const isExpired = startDateTime < new Date();
    const isInvalidTime = isExpired;

    // Safely initialize vehicleId
    const initialVehicleId = selectedVehicle?.id || (vehicles.length > 0 ? vehicles[0].id : '');
    const [vehicleId, setVehicleId] = useState<string>(initialVehicleId);

    const vehicle = vehicles.find(v => v.id === vehicleId) || (vehicles.length > 0 ? vehicles[0] : undefined);

    // Safety check for pricing
    const hourlyRate = location?.pricing?.hourly || 0;

    // Calculate price based on duration + vehicle type multiplier
    const vehicleMultiplier = vehicle ? (VEHICLE_RATES[vehicle.type] / 20) : 1;
    const totalCost = (hourlyRate * duration * vehicleMultiplier);

    const handleConfirm = () => {
        if (!user) {
            toast({ title: "Error", description: "Please log in first.", variant: "destructive" });
            return;
        }
        if (!vehicle) {
            toast({ title: "Error", description: "Please add a vehicle first.", variant: "destructive" });
            return;
        }
        if (isClosed) {
            toast({ title: "Booking Error", description: "Parking Location is Closed.", variant: "destructive" });
            return;
        }
        if (isFullyBooked) {
            toast({ title: "Booking Error", description: "Parking Location is Fully Booked.", variant: "destructive" });
            return;
        }
        if (isExpired) {
            toast({ title: "Booking Expired", description: "Cannot book expired time slots.", variant: "destructive" });
            return;
        }

        const endDateTime = addHours(startDateTime, duration);

        const newBooking: Booking = {
            id: `bk_${Date.now()}`,
            user_id: user.id,
            location_id: location.id,
            location_name: location.name,
            location_address: location.address,
            vehicle_id: vehicle.id,
            vehicle_number: vehicle.number,
            start_time: startDateTime.toISOString(),
            end_time: endDateTime.toISOString(),
            duration_hours: duration,
            total_price: totalCost,
            status: 'upcoming',
            created_at: new Date().toISOString()
        };

        addBooking(newBooking);
        toast({
            title: "Booking Scheduled! 📅",
            description: `Reserved at ${location.name} for ${format(startDateTime, 'PPP p')}`
        });
        onClose();
    };

    const getButtonText = () => {
        if (!user) return "Login Required";
        if (!vehicle) return "Add Vehicle First";
        if (isClosed) return "Parking Closed";
        if (isFullyBooked) return "Fully Booked";
        if (isExpired) return "Invalid / Expired Time";
        return "Confirm Schedule";
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-6">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 bg-black/70 backdrop-blur-md"
                        onClick={onClose}
                    />

                    <motion.div
                        initial={{ y: 50, opacity: 0, scale: 0.95 }}
                        animate={{ y: 0, opacity: 1, scale: 1 }}
                        exit={{ y: 50, opacity: 0, scale: 0.95 }}
                        transition={{ type: "spring", damping: 25, stiffness: 300 }}
                        className="relative w-full max-w-md bg-background rounded-[2rem] overflow-hidden shadow-2xl max-h-[85vh] flex flex-col border border-border/40"
                    >
                        {/* Header */}
                        <div className="p-5 pb-3 border-b border-border/50 bg-card/50 flex-shrink-0">
                            <div className="flex justify-between items-center mb-1">
                                <Badge variant="outline" className="rounded-full border-primary/20 text-primary bg-primary/5 uppercase text-[10px] tracking-widest font-bold">
                                    Schedule Parking
                                </Badge>
                                <Button variant="ghost" size="icon" onClick={onClose} className="h-8 w-8 rounded-full hover:bg-muted">
                                    <X className="w-4 h-4" />
                                </Button>
                            </div>
                            <h2 className="text-xl font-black tracking-tight text-foreground">{location?.name || 'Parking Location'}</h2>
                            <p className="text-xs text-muted-foreground truncate">{location?.address || ''}</p>
                        </div>

                        {/* Scrollable Content */}
                        <div className="flex-1 overflow-y-auto p-5 space-y-5 scrollbar-none">

                            {/* Date Selection */}
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                                    <CalendarIcon className="w-3.5 h-3.5 text-primary" /> Select Date
                                </label>
                                <div className="border border-border/60 rounded-2xl p-2 bg-card/60 flex justify-center">
                                    <style>{`.rdp { --rdp-cell-size: 38px; --rdp-accent-color: hsl(var(--primary)); margin: 0; } .rdp-day_selected { background-color: var(--rdp-accent-color); font-weight: bold; }`}</style>
                                    <DayPicker
                                        mode="single"
                                        selected={date}
                                        onSelect={(d) => d && setDate(d)}
                                        disabled={{ before: startOfDay(new Date()) }}
                                        className="mx-auto"
                                    />
                                </div>
                            </div>

                            {/* Time & Duration */}
                            <div className="grid grid-cols-2 gap-3">
                                <div className="space-y-1.5">
                                    <label className="text-xs font-bold text-muted-foreground uppercase flex items-center gap-1.5">
                                        <Clock className="w-3.5 h-3.5 text-primary" /> Start Time
                                    </label>
                                    <div className="relative">
                                        <input
                                            type="time"
                                            value={startTime}
                                            onChange={(e) => setStartTime(e.target.value)}
                                            className="w-full h-10 px-3 rounded-xl border border-input bg-card text-sm font-medium focus:ring-2 focus:ring-primary/50 outline-none"
                                        />
                                    </div>
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-xs font-bold text-muted-foreground uppercase">Duration</label>
                                    <select
                                        value={duration}
                                        onChange={(e) => setDuration(Number(e.target.value))}
                                        className="w-full h-10 px-3 rounded-xl border border-input bg-card text-sm font-medium focus:ring-2 focus:ring-primary/50 outline-none appearance-none cursor-pointer"
                                    >
                                        {[1, 2, 3, 4, 5, 8, 12, 24].map(h => (
                                            <option key={h} value={h}>{h} Hour{h > 1 ? 's' : ''}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            {/* Vehicle Selection */}
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                                    <Car className="w-3.5 h-3.5 text-primary" /> Select Vehicle
                                </label>

                                {vehicles.length > 0 ? (
                                    <div className="grid grid-cols-1 gap-2">
                                        {vehicles.map(v => (
                                            <div
                                                key={v.id}
                                                onClick={() => setVehicleId(v.id)}
                                                className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${vehicleId === v.id ? 'border-primary bg-primary/10 shadow-sm' : 'border-border/60 bg-card hover:bg-muted/50'}`}
                                            >
                                                <div className="flex items-center gap-3">
                                                    <div className="h-8 w-8 rounded-full bg-background flex items-center justify-center shadow-sm text-lg">
                                                        {v.type === 'car' ? '🚗' : v.type === 'bike' ? '🏍️' : '🚛'}
                                                    </div>
                                                    <div>
                                                        <p className="font-bold text-sm leading-tight">{v.number}</p>
                                                        <p className="text-xs text-muted-foreground capitalize">{v.brand || v.type}</p>
                                                    </div>
                                                </div>
                                                {vehicleId === v.id && <div className="h-2.5 w-2.5 rounded-full bg-primary" />}
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 flex flex-col items-center gap-2">
                                        <p className="text-amber-600 dark:text-amber-400 text-xs font-medium text-center">
                                            No vehicles found. Please add a vehicle first.
                                        </p>
                                        <Button
                                            size="sm"
                                            variant="default"
                                            onClick={() => {
                                                onClose();
                                                navigate('/add-vehicle');
                                            }}
                                            className="bg-amber-500 text-white hover:bg-amber-600 rounded-lg text-xs font-bold h-8"
                                        >
                                            Add Vehicle Now
                                        </Button>
                                    </div>
                                )}
                            </div>

                        </div>

                        {/* Footer / total */}
                        <div className="p-5 bg-card border-t border-border/50 flex-shrink-0">
                            {/* Validation Banners */}
                            {(isClosed || isFullyBooked || isExpired) && (
                                <div className="mb-3">
                                    {isClosed && (
                                        <div className="bg-red-500/10 border border-red-500/20 text-red-500 rounded-xl p-2.5 text-center font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2">
                                            <XCircle className="w-4 h-4 shrink-0" /> Parking Closed
                                        </div>
                                    )}
                                    {isFullyBooked && !isClosed && (
                                        <div className="bg-red-500/10 border border-red-500/20 text-red-500 rounded-xl p-2.5 text-center font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2">
                                            <AlertCircle className="w-4 h-4 shrink-0" /> Fully Booked
                                        </div>
                                    )}
                                    {isExpired && !isClosed && !isFullyBooked && (
                                        <div className="bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 rounded-xl p-2.5 text-center font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2">
                                            <AlertTriangle className="w-4 h-4 shrink-0" /> Selected time is in the past
                                        </div>
                                    )}
                                </div>
                            )}

                            <div className="flex items-center justify-between mb-3">
                                <div className="flex flex-col">
                                    <span className="text-[11px] text-muted-foreground font-bold uppercase tracking-wider">Total Estimate</span>
                                    <div className="flex items-baseline gap-1">
                                        <span className="text-2xl font-black text-foreground">₹{totalCost.toFixed(0)}</span>
                                        <span className="text-xs text-muted-foreground font-medium">/ {duration} hrs</span>
                                    </div>
                                </div>
                            </div>
                            <Button
                                size="lg"
                                className="w-full font-bold text-base h-12 rounded-xl shadow-lg shadow-primary/20"
                                onClick={handleConfirm}
                                disabled={!vehicle || !user || isClosed || isFullyBooked || isExpired || isInvalidTime}
                            >
                                {getButtonText()}
                            </Button>
                        </div>

                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}

