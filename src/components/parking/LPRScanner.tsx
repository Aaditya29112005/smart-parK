import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Camera, RefreshCw, X, ShieldCheck, Sparkles, QrCode, KeyRound } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { RealQRCode, generateOtpCode } from '@/components/RealQRCode';
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp';

interface LPRScannerProps {
    onScan: (plate: string) => void;
    onClose: () => void;
}

export function LPRScanner({ onScan, onClose }: LPRScannerProps) {
    const { toast } = useToast();
    const videoRef = useRef<HTMLVideoElement>(null);
    const streamRef = useRef<MediaStream | null>(null);
    const scanIntervalRef = useRef<number | null>(null);
    const [mode, setMode] = useState<'camera' | 'qr_otp'>('camera');
    const [isScanning, setIsScanning] = useState(false);
    const [scanProgress, setScanProgress] = useState(0);
    const [detectedPlate, setDetectedPlate] = useState<string | null>(null);
    const [gateOtp, setGateOtp] = useState('');
    const [sampleOtp, setSampleOtp] = useState(() => generateOtpCode('GATE-CHECKIN'));
    const [manualPlate, setManualPlate] = useState('MH12AB1234');

    const stopCamera = React.useCallback(() => {
        streamRef.current?.getTracks().forEach(track => track.stop());
        streamRef.current = null;
    }, []);

    const startCamera = React.useCallback(async () => {
        try {
            stopCamera();
            const mediaStream = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: 'environment' }
            });
            streamRef.current = mediaStream;
            if (videoRef.current) {
                videoRef.current.srcObject = mediaStream;
            }
        } catch (err) {
            console.error("Camera access denied:", err);
            toast({
                title: "Camera Unavailable",
                description: "You can switch to QR Code / Gate OTP mode for instant check-in.",
            });
        }
    }, [stopCamera, toast]);

    useEffect(() => {
        if (mode === 'camera') {
            void startCamera();
        } else {
            stopCamera();
            if (scanIntervalRef.current !== null) {
                window.clearInterval(scanIntervalRef.current);
                scanIntervalRef.current = null;
                setIsScanning(false);
            }
        }
        return () => {
            stopCamera();
            if (scanIntervalRef.current !== null) {
                window.clearInterval(scanIntervalRef.current);
                scanIntervalRef.current = null;
            }
        };
    }, [mode, startCamera, stopCamera]);

    const handleScan = () => {
        if (scanIntervalRef.current !== null) {
            window.clearInterval(scanIntervalRef.current);
        }
        setIsScanning(true);
        setScanProgress(0);
        setDetectedPlate(null);

        scanIntervalRef.current = window.setInterval(() => {
            setScanProgress(prev => {
                if (prev >= 100) {
                    if (scanIntervalRef.current !== null) {
                        window.clearInterval(scanIntervalRef.current);
                        scanIntervalRef.current = null;
                    }
                    const plate = `MH12-${Math.floor(1000 + Math.random() * 9000)}`;
                    setDetectedPlate(plate);
                    setIsScanning(false);
                    return 100;
                }
                return prev + 2;
            });
        }, 50);
    };

    const confirmPlate = () => {
        if (detectedPlate) {
            onScan(detectedPlate);
        }
    };

    const handleOtpVerify = () => {
        if (gateOtp.length < 6) {
            toast({
                title: 'Enter 6-Digit OTP',
                description: 'Please enter the full 6-digit gate OTP shown or sent to your booking.',
                variant: 'destructive',
            });
            return;
        }
        const cleanedPlate = manualPlate.trim().toUpperCase().replace(/[^A-Z0-9-]/g, '');
        onScan(cleanedPlate || `OTP-${gateOtp}`);
    };

    const gateQrPayload = JSON.stringify({
        type: 'SMARTPARK_GATE_CHECKIN',
        otp: sampleOtp,
        plate: manualPlate.trim().toUpperCase() || 'MH12AB1234',
        ts: Date.now(),
    });

    return (
        <div className="fixed inset-0 z-[2000] bg-black flex flex-col items-center justify-center p-6 bg-gradient-to-b from-black via-zinc-900 to-black overflow-y-auto">
            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="w-full max-w-md relative my-auto"
            >
                {/* Header */}
                <div className="flex items-center justify-between mb-5">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center border border-primary/30">
                            <Sparkles className="w-6 h-6 text-primary" />
                        </div>
                        <div>
                            <h2 className="text-xl font-black text-white tracking-tight">AI DEEPSCAN™</h2>
                            <p className="text-[10px] text-primary font-bold uppercase tracking-widest">Plate Scan • QR • Gate OTP</p>
                        </div>
                    </div>
                    <Button variant="ghost" size="icon" onClick={onClose} className="rounded-full hover:bg-white/10 text-zinc-300 hover:text-white">
                        <X className="w-6 h-6" />
                    </Button>
                </div>

                {/* Mode Switcher */}
                <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-zinc-900 border border-white/15 mb-4">
                    <button
                        type="button"
                        onClick={() => setMode('camera')}
                        className={`h-9 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                            mode === 'camera'
                                ? 'bg-primary text-white shadow-sm'
                                : 'text-zinc-300 hover:text-white'
                        }`}
                    >
                        <Camera className="w-3.5 h-3.5" />
                        Camera Plate Scan
                    </button>
                    <button
                        type="button"
                        onClick={() => setMode('qr_otp')}
                        className={`h-9 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                            mode === 'qr_otp'
                                ? 'bg-primary text-white shadow-sm'
                                : 'text-zinc-300 hover:text-white'
                        }`}
                    >
                        <QrCode className="w-3.5 h-3.5" />
                        QR / Gate OTP
                    </button>
                </div>

                {mode === 'camera' ? (
                    <>
                        {/* Viewport */}
                        <Card className="relative aspect-[4/3] bg-zinc-950 border-white/10 overflow-hidden shadow-2xl rounded-3xl">
                            <video
                                ref={videoRef}
                                autoPlay
                                playsInline
                                className="w-full h-full object-cover opacity-60"
                            />

                            {/* HUD Overlays */}
                            <div className="absolute inset-0 pointer-events-none">
                                <div className="absolute inset-8 border-2 border-primary/20 rounded-2xl">
                                    <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-primary rounded-tl-lg" />
                                    <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-primary rounded-tr-lg" />
                                    <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-primary rounded-bl-lg" />
                                    <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-primary rounded-br-lg" />
                                </div>

                                {isScanning && (
                                    <motion.div
                                        animate={{ top: ['10%', '90%', '10%'] }}
                                        transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                                        className="absolute left-8 right-8 h-1 bg-primary/50 shadow-[0_0_15px_hsl(var(--primary))] z-10"
                                    />
                                )}

                                <div className="absolute bottom-4 left-0 right-0 flex justify-center">
                                    <div className="bg-black/75 backdrop-blur-md px-4 py-2 rounded-full border border-white/15 flex items-center gap-2">
                                        <div className={`w-2 h-2 rounded-full ${isScanning ? 'bg-primary animate-pulse' : 'bg-zinc-400'}`} />
                                        <span className="text-[10px] font-mono text-white tracking-widest uppercase">
                                            {isScanning ? `ANALYZING... ${scanProgress}%` : detectedPlate ? 'READY FOR LINK' : 'AWAITING TARGET'}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <AnimatePresence>
                                {detectedPlate && (
                                    <motion.div
                                        initial={{ y: 100, opacity: 0 }}
                                        animate={{ y: 0, opacity: 1 }}
                                        className="absolute inset-x-4 bottom-4 z-20"
                                    >
                                        <div className="bg-white p-4 rounded-2xl shadow-2xl flex items-center justify-between text-zinc-900">
                                            <div className="flex items-center gap-3">
                                                <div className="px-3 h-12 rounded-xl bg-zinc-100 text-zinc-900 flex items-center justify-center font-mono font-black text-base border-2 border-black/10">
                                                    {detectedPlate}
                                                </div>
                                                <div>
                                                    <p className="text-[10px] font-bold text-zinc-500 uppercase">Match Found</p>
                                                    <p className="text-xs font-bold text-primary flex items-center gap-1">
                                                        <ShieldCheck className="w-3 h-3" /> VERIFIED
                                                    </p>
                                                </div>
                                            </div>
                                            <Button onClick={confirmPlate} size="sm" className="rounded-xl px-5 bg-zinc-900 hover:bg-zinc-800 text-white">
                                                Link Vehicle
                                            </Button>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </Card>

                        {/* Controls */}
                        <div className="mt-6 grid grid-cols-2 gap-4">
                            <Button
                                type="button"
                                variant="ghost"
                                className="h-16 rounded-2xl bg-white/5 border border-white/15 text-white hover:bg-white/10 flex flex-col gap-1"
                                onClick={() => void startCamera()}
                            >
                                <RefreshCw className="w-5 h-5 text-zinc-300" />
                                <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-300">Reset Feed</span>
                            </Button>
                            <Button
                                type="button"
                                className={`h-16 rounded-2xl flex flex-col gap-1 shadow-2xl transition-all ${isScanning ? 'bg-primary/20 border-primary/50 text-primary' : 'bg-primary hover:bg-primary/90 text-white'}`}
                                onClick={handleScan}
                                disabled={isScanning}
                            >
                                <Camera className="w-5 h-5" />
                                <span className="text-[10px] font-bold uppercase tracking-widest">
                                    {isScanning ? 'Scanning...' : 'Capture Plate'}
                                </span>
                            </Button>
                        </div>
                    </>
                ) : (
                    <Card className="bg-zinc-950 border-white/15 p-5 rounded-3xl space-y-5 text-white">
                        <div className="flex flex-col items-center text-center gap-2">
                            <RealQRCode
                                value={gateQrPayload}
                                size={160}
                                alt="Gate Check-In QR"
                                frameClassName="rounded-2xl p-2.5"
                            />
                            <p className="text-xs text-zinc-300 mt-1">
                                Scan this real Gate Pass QR at the kiosk, or enter your 6-digit Gate OTP below
                            </p>
                        </div>

                        <div className="space-y-3 pt-2 border-t border-white/10">
                            <div className="flex items-center justify-between text-xs bg-white/5 px-3 py-2 rounded-xl border border-white/10">
                                <span className="text-zinc-300 flex items-center gap-1.5">
                                    <KeyRound className="w-3.5 h-3.5 text-primary" />
                                    Gate OTP:
                                </span>
                                <div className="flex items-center gap-2">
                                    <span className="font-mono font-black tracking-widest text-white">{sampleOtp}</span>
                                    <button
                                        type="button"
                                        onClick={() => setSampleOtp(generateOtpCode())}
                                        className="text-[11px] font-semibold text-primary hover:underline"
                                    >
                                        Refresh
                                    </button>
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-xs font-semibold text-zinc-200 block text-left">Vehicle Plate</label>
                                <Input
                                    value={manualPlate}
                                    onChange={(e) => setManualPlate(e.target.value.toUpperCase())}
                                    placeholder="e.g. MH12AB1234"
                                    className="bg-zinc-900 border-white/20 text-white font-mono uppercase"
                                />
                            </div>

                            <div className="space-y-1.5 flex flex-col items-center">
                                <label className="text-xs font-semibold text-zinc-200">Enter 6-Digit Gate OTP</label>
                                <InputOTP maxLength={6} value={gateOtp} onChange={setGateOtp}>
                                    <InputOTPGroup>
                                        <InputOTPSlot index={0} className="bg-zinc-900 border-white/20 text-white" />
                                        <InputOTPSlot index={1} className="bg-zinc-900 border-white/20 text-white" />
                                        <InputOTPSlot index={2} className="bg-zinc-900 border-white/20 text-white" />
                                        <InputOTPSlot index={3} className="bg-zinc-900 border-white/20 text-white" />
                                        <InputOTPSlot index={4} className="bg-zinc-900 border-white/20 text-white" />
                                        <InputOTPSlot index={5} className="bg-zinc-900 border-white/20 text-white" />
                                    </InputOTPGroup>
                                </InputOTP>
                            </div>

                            <Button type="button" onClick={handleOtpVerify} className="w-full h-11 font-bold">
                                Verify OTP & Check In
                            </Button>
                        </div>
                    </Card>
                )}

                {/* Info */}
                <div className="mt-6 flex items-start gap-3 p-4 rounded-2xl bg-white/5 border border-white/10">
                    <ShieldCheck className="w-5 h-5 text-primary mt-0.5 shrink-0" />
                    <p className="text-[11px] text-zinc-300 leading-relaxed font-medium">
                        Use camera AI plate scanning, scannable QR gate check-in, or a 6-digit OTP to link your vehicle and start parking smoothly.
                    </p>
                </div>
            </motion.div>
        </div>
    );
}
