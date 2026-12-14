import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
    QrCode,
    Download,
    Printer,
    Car,
    ShieldCheck,
    CheckCircle2,
    KeyRound
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ParkingSession } from '@/types/parking';
import { RealQRCode, GateOtpPanel, downloadQrDataUrl } from '@/components/RealQRCode';

interface DigitalTicketProps {
    session: ParkingSession;
    onClose?: () => void;
}

export function DigitalTicket({ session, onClose }: DigitalTicketProps) {
    const [verificationMode, setVerificationMode] = useState<'qr' | 'otp'>('qr');
    const ticketId = `PK-${session.id.slice(-6).toUpperCase()}`;
    const entryTime = new Date(session.start_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const entryDate = new Date(session.start_time).toLocaleDateString([], { day: 'numeric', month: 'short', year: 'numeric' });
    const qrPayload = JSON.stringify({
        type: 'SMARTPARK_PERMIT',
        ticketId,
        slot: session.slot?.name ?? 'N/A',
        vehicle: session.vehicle?.number ?? 'N/A',
        start: session.start_time,
    });

    const handlePrint = () => {
        window.print();
    };

    const handleSaveQr = () => {
        void downloadQrDataUrl(qrPayload, `${ticketId}-permit-qr.png`);
    };

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-sm mx-auto bg-card text-card-foreground border border-border rounded-[2.5rem] overflow-hidden shadow-2xl relative"
        >
            {/* Ticket Header */}
            <div className="bg-primary p-8 text-white relative overflow-hidden">
                <div className="flex justify-between items-start relative z-10">
                    <div>
                        <p className="text-[10px] font-black tracking-[0.2em] opacity-80 uppercase mb-1">Electronic Permit</p>
                        <h2 className="text-3xl font-black tracking-tighter">{ticketId}</h2>
                    </div>
                    <div className="w-12 h-12 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center">
                        <ShieldCheck className="w-7 h-7" />
                    </div>
                </div>

                {/* Background Decor */}
                <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16" />
                <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full -ml-12 -mb-12" />
            </div>

            {/* Ticket Content */}
            <div className="p-8 space-y-8 relative">
                {/* Dashed Line Separator */}
                <div className="absolute -top-3 left-0 right-0 flex items-center px-4">
                    <div className="w-6 h-6 bg-background rounded-full -ml-7 shadow-inner" />
                    <div className="flex-1 border-t-2 border-dashed border-primary/20" />
                    <div className="w-6 h-6 bg-background rounded-full -mr-7 shadow-inner" />
                </div>

                {/* Main Info Grid */}
                <div className="grid grid-cols-2 gap-8">
                    <div className="space-y-1">
                        <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Arrival</p>
                        <p className="text-xl font-black text-foreground">{entryTime}</p>
                        <p className="text-[10px] font-bold text-muted-foreground">{entryDate}</p>
                    </div>
                    <div className="space-y-1 text-right">
                        <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Zone / Slot</p>
                        <p className="text-xl font-black text-primary">{session.slot?.name}</p>
                        <p className="text-[10px] font-bold text-muted-foreground px-2 py-0.5 bg-primary/10 rounded-full inline-block">SECURED</p>
                    </div>
                </div>

                {/* Vehicle Details */}
                <div className="p-4 bg-muted/50 rounded-2xl flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-card border border-border shadow-sm flex items-center justify-center">
                        <Car className="w-6 h-6 text-primary" />
                    </div>
                    <div className="flex-1">
                        <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest leading-none mb-1">Registered Vehicle</p>
                        <p className="font-black text-lg tracking-tight text-foreground">{session.vehicle?.number}</p>
                    </div>
                    <CheckCircle2 className="w-5 h-5 text-success" />
                </div>

                {/* Verification Mode Switcher: Real QR Code OR Gate OTP */}
                <div className="space-y-4">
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
                            QR Code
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
                        <div className="text-center py-2 relative group">
                            <div className="relative z-10 inline-flex flex-col items-center">
                                <RealQRCode
                                    value={qrPayload}
                                    size={192}
                                    alt={`Scannable parking permit QR for ${ticketId}`}
                                    frameClassName="rounded-3xl p-4"
                                />
                            </div>
                            <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mt-4 flex items-center justify-center gap-2">
                                <QrCode className="w-3 h-3 text-primary" />
                                Scan for validation at checkpoint
                            </p>
                        </div>
                    ) : (
                        <GateOtpPanel
                            seed={`${ticketId}:${session.vehicle?.number ?? ''}`}
                            title="Checkpoint Gate OTP"
                            subtitle="Enter or share this 6-digit OTP at the barrier keypad if QR scanning isn't available"
                        />
                    )}
                </div>

                {/* Actions */}
                <div className="grid grid-cols-2 gap-4 pt-4 border-t border-border">
                    <Button variant="outline" className="h-12 rounded-xl text-[10px] font-black uppercase tracking-widest gap-2" onClick={handlePrint}>
                        <Printer className="w-4 h-4" />
                        Print
                    </Button>
                    <Button className="h-12 rounded-xl text-[10px] font-black uppercase tracking-widest gap-2" onClick={handleSaveQr}>
                        <Download className="w-4 h-4" />
                        Save QR
                    </Button>
                </div>
            </div>

            {/* Footer Tag */}
            <div className="bg-muted/50 p-4 text-center">
                <p className="text-[10px] font-bold text-muted-foreground">Powered by Smart Park OS v4.0</p>
            </div>
        </motion.div>
    );
}
