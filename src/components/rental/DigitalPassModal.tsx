import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, QrCode, Download, ShieldCheck, PhoneCall, CheckCircle2, KeyRound } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { RentalBooking } from '@/types/rental';
import { RealQRCode, GateOtpPanel, downloadQrDataUrl } from '@/components/RealQRCode';

interface DigitalPassModalProps {
  isOpen: boolean;
  onClose: () => void;
  booking: RentalBooking | null;
}

export function DigitalPassModal({ isOpen, onClose, booking }: DigitalPassModalProps) {
  const [verificationMode, setVerificationMode] = useState<'qr' | 'otp'>('qr');

  if (!booking) return null;

  const qrPayload =
    booking.qrCodeValue ||
    JSON.stringify({
      type: 'SMARTPARK_RENTAL_PASS',
      bookingCode: booking.bookingCode,
      slot: booking.slotNumber,
      vehicle: booking.vehicleNumber,
      start: booking.startTime,
      end: booking.endTime,
    });

  const handleDownload = () => {
    void downloadQrDataUrl(qrPayload, `smartpark-pass-${booking.bookingCode}.png`);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            onClick={onClose}
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="relative w-full max-w-lg bg-card border border-border rounded-3xl overflow-hidden shadow-2xl z-10 my-8 text-card-foreground"
          >
            {/* Top Pass Header */}
            <div className="p-6 bg-muted/40 border-b border-border flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-primary flex items-center justify-center text-primary-foreground shadow-md">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div>
                  <Badge className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30 text-[10px] uppercase font-bold tracking-widest">
                    Smart Park Confirmed Pass
                  </Badge>
                  <h3 className="text-lg font-black text-foreground leading-tight mt-0.5">
                    Rental Parking Pass
                  </h3>
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={onClose}
                className="h-9 w-9 rounded-full bg-card text-muted-foreground hover:text-foreground shadow-sm border border-border"
              >
                <X className="w-5 h-5" />
              </Button>
            </div>

            {/* Ticket Body */}
            <div className="p-6 space-y-5">
              {/* Switcher: Real QR Code OR Gate OTP */}
              <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-muted border border-border">
                <button
                  type="button"
                  onClick={() => setVerificationMode('qr')}
                  className={`h-9 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                    verificationMode === 'qr'
                      ? 'bg-card text-foreground shadow-sm border border-border'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  <QrCode className="w-3.5 h-3.5 text-primary" />
                  Real QR Code
                </button>
                <button
                  type="button"
                  onClick={() => setVerificationMode('otp')}
                  className={`h-9 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                    verificationMode === 'otp'
                      ? 'bg-card text-foreground shadow-sm border border-border'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  <KeyRound className="w-3.5 h-3.5 text-primary" />
                  Gate OTP
                </button>
              </div>

              {verificationMode === 'qr' ? (
                <div className="bg-muted/40 p-5 rounded-3xl text-center shadow-inner flex flex-col items-center justify-center relative overflow-hidden border border-border">
                  <div className="inline-flex items-center gap-1 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold px-2.5 py-0.5 rounded-full border border-emerald-500/30 mb-3">
                    <CheckCircle2 className="w-3 h-3" /> Active Pass
                  </div>

                  <RealQRCode
                    value={qrPayload}
                    size={192}
                    alt={`Scannable Rental Pass QR for ${booking.bookingCode}`}
                    frameClassName="rounded-2xl p-3 my-1 shadow-md"
                  />

                  <p className="text-xs font-mono font-bold text-foreground tracking-wider mt-3">
                    PASS CODE: {booking.bookingCode}
                  </p>
                  <p className="text-[11px] text-muted-foreground font-medium mt-0.5">
                    Scan at automated gate barrier or show to host
                  </p>
                </div>
              ) : (
                <GateOtpPanel
                  seed={`${booking.bookingCode}:${booking.slotNumber}`}
                  title="Barrier / Host Verification OTP"
                  subtitle="Share or type this 6-digit OTP to verify entry with the host or gate keypad"
                />
              )}

              {/* Parking Details Summary */}
              <div className="space-y-3 bg-muted/40 border border-border p-4 rounded-2xl text-xs font-medium">
                <div className="flex items-center justify-between pb-2 border-b border-border">
                  <span className="text-muted-foreground">Listing Spot</span>
                  <span className="font-bold text-foreground text-right truncate max-w-[200px]">
                    {booking.listing.title}
                  </span>
                </div>

                <div className="flex items-center justify-between pb-2 border-b border-border">
                  <span className="text-muted-foreground">Address</span>
                  <span className="font-medium text-foreground/90 text-right truncate max-w-[220px]">
                    {booking.listing.address}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 py-1">
                  <div>
                    <p className="text-muted-foreground text-[10px]">Vehicle Number</p>
                    <p className="font-black text-emerald-600 dark:text-emerald-400 text-sm">{booking.vehicleNumber}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-muted-foreground text-[10px]">Assigned Slot</p>
                    <p className="font-black text-primary text-sm">{booking.slotNumber}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-border">
                  <div>
                    <p className="text-muted-foreground text-[10px]">Start Time</p>
                    <p className="font-bold text-foreground">{new Date(booking.startTime).toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' })}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-muted-foreground text-[10px]">End Time</p>
                    <p className="font-bold text-foreground">{new Date(booking.endTime).toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' })}</p>
                  </div>
                </div>
              </div>

              {/* Host Contact Box */}
              <div className="p-3.5 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-between">
                <div>
                  <p className="text-[10px] uppercase font-bold text-primary tracking-wider">Host Support</p>
                  <p className="text-xs font-bold text-foreground">{booking.listing.host.name}</p>
                  <p className="text-[11px] text-muted-foreground">{booking.listing.host.phone}</p>
                </div>
                <a
                  href={`tel:${booking.listing.host.phone}`}
                  className="h-9 px-3 rounded-xl bg-primary text-primary-foreground text-xs font-bold flex items-center gap-1.5 hover:bg-primary/90 transition-all shadow-sm"
                >
                  <PhoneCall className="w-3.5 h-3.5" />
                  <span>Call Host</span>
                </a>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="p-4 bg-muted/40 border-t border-border flex items-center gap-3">
              <Button
                variant="outline"
                className="flex-1 font-bold rounded-xl"
                onClick={handleDownload}
              >
                <Download className="w-4 h-4 mr-2" />
                Download QR
              </Button>
              <Button
                className="flex-1 font-bold rounded-xl"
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
