import { motion, AnimatePresence } from 'framer-motion';
import { X, QrCode, Download, Share2, ShieldCheck, MapPin, Calendar, Clock, Car, PhoneCall, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { RentalBooking } from '@/types/rental';

interface DigitalPassModalProps {
  isOpen: boolean;
  onClose: () => void;
  booking: RentalBooking | null;
}

export function DigitalPassModal({ isOpen, onClose, booking }: DigitalPassModalProps) {
  if (!booking) return null;

  const handleDownload = () => {
    window.print();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm"
            onClick={onClose}
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="relative w-full max-w-lg bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-2xl z-10 my-8 text-slate-900"
          >
            {/* Top Pass Header */}
            <div className="p-6 bg-gradient-to-r from-indigo-50 via-purple-50 to-emerald-50 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-indigo-600 flex items-center justify-center text-white shadow-md">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div>
                  <Badge className="bg-emerald-100 text-emerald-800 border-emerald-300 text-[10px] uppercase font-bold tracking-widest">
                    Smart Park Confirmed Pass
                  </Badge>
                  <h3 className="text-lg font-black text-slate-900 leading-tight mt-0.5">
                    Rental Parking Pass
                  </h3>
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={onClose}
                className="h-9 w-9 rounded-full bg-white text-slate-500 hover:text-slate-900 shadow-sm border border-slate-200"
              >
                <X className="w-5 h-5" />
              </Button>
            </div>

            {/* Ticket Body */}
            <div className="p-6 space-y-6">
              {/* QR Code Block */}
              <div className="bg-slate-50 p-6 rounded-3xl text-center shadow-inner flex flex-col items-center justify-center relative overflow-hidden border border-slate-200">
                <div className="absolute top-3 left-3 bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 border border-emerald-200">
                  <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Active Pass
                </div>

                {/* SVG QR Code Simulation */}
                <div className="w-48 h-48 bg-slate-900 p-3 rounded-2xl flex items-center justify-center border-4 border-slate-950 my-2 shadow-md">
                  <svg viewBox="0 0 100 100" className="w-full h-full text-white fill-current">
                    <rect x="0" y="0" width="30" height="30" rx="4" fill="#10B981" />
                    <rect x="5" y="5" width="20" height="20" rx="2" fill="#090D16" />
                    <rect x="10" y="10" width="10" height="10" rx="1" fill="#10B981" />

                    <rect x="70" y="0" width="30" height="30" rx="4" fill="#6366F1" />
                    <rect x="75" y="5" width="20" height="20" rx="2" fill="#090D16" />
                    <rect x="80" y="10" width="10" height="10" rx="1" fill="#6366F1" />

                    <rect x="0" y="70" width="30" height="30" rx="4" fill="#3B82F6" />
                    <rect x="0" y="35" width="15" height="15" fill="#10B981" />
                    <rect x="20" y="40" width="20" height="10" fill="#6366F1" />

                    <rect x="40" y="0" width="15" height="25" fill="#3B82F6" />
                    <rect x="40" y="35" width="20" height="20" fill="#10B981" />
                    <rect x="40" y="65" width="25" height="25" fill="#6366F1" />

                    <rect x="70" y="35" width="25" height="15" fill="#3B82F6" />
                    <rect x="70" y="70" width="15" height="25" fill="#10B981" />

                    <circle cx="50" cy="50" r="8" fill="#EC4899" />
                  </svg>
                </div>

                <p className="text-xs font-mono font-bold text-slate-800 tracking-wider">
                  PASS CODE: {booking.bookingCode}
                </p>
                <p className="text-[11px] text-slate-500 font-medium">
                  Scan at automated gate barrier or show to host
                </p>
              </div>

              {/* Parking Details Summary */}
              <div className="space-y-3 bg-slate-50 border border-slate-200 p-4 rounded-2xl text-xs font-medium">
                <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                  <span className="text-slate-500">Listing Spot</span>
                  <span className="font-bold text-slate-900 text-right truncate max-w-[200px]">
                    {booking.listing.title}
                  </span>
                </div>

                <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                  <span className="text-slate-500">Address</span>
                  <span className="font-medium text-slate-700 text-right truncate max-w-[220px]">
                    {booking.listing.address}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 py-1">
                  <div>
                    <p className="text-slate-500 text-[10px]">Vehicle Number</p>
                    <p className="font-black text-emerald-600 text-sm">{booking.vehicleNumber}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-slate-500 text-[10px]">Assigned Slot</p>
                    <p className="font-black text-indigo-600 text-sm">{booking.slotNumber}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-200">
                  <div>
                    <p className="text-slate-500 text-[10px]">Start Time</p>
                    <p className="font-bold text-slate-900">{new Date(booking.startTime).toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' })}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-slate-500 text-[10px]">End Time</p>
                    <p className="font-bold text-slate-900">{new Date(booking.endTime).toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' })}</p>
                  </div>
                </div>
              </div>

              {/* Host Contact Box */}
              <div className="p-3.5 rounded-2xl bg-indigo-50 border border-indigo-200 flex items-center justify-between">
                <div>
                  <p className="text-[10px] uppercase font-bold text-indigo-700 tracking-wider">Host Support</p>
                  <p className="text-xs font-bold text-slate-900">{booking.listing.host.name}</p>
                  <p className="text-[11px] text-slate-600">{booking.listing.host.phone}</p>
                </div>
                <a
                  href={`tel:${booking.listing.host.phone}`}
                  className="h-9 px-3 rounded-xl bg-indigo-600 text-white text-xs font-bold flex items-center gap-1.5 hover:bg-indigo-700 transition-all shadow-sm"
                >
                  <PhoneCall className="w-3.5 h-3.5" />
                  <span>Call Host</span>
                </a>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center gap-3">
              <Button
                variant="outline"
                className="flex-1 border-slate-300 hover:bg-slate-100 text-slate-700 font-bold rounded-xl"
                onClick={handleDownload}
              >
                <Download className="w-4 h-4 mr-2" />
                Download Pass
              </Button>
              <Button
                className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl"
                onClick={onClose}
              >
                Done & Go to Map
              </Button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
