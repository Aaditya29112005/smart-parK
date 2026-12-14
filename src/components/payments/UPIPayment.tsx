import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader2, CheckCircle2, ChevronRight, Smartphone, ShieldCheck, QrCode, KeyRound, Download } from 'lucide-react';
import { RealQRCode, generateOtpCode, downloadQrDataUrl } from '@/components/RealQRCode';
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp';

interface UPIPaymentProps {
    amount: number;
    onSuccess: () => void;
}

const UPI_APPS = [
    { id: 'gpay', name: 'GPay', color: '#4285F4' },
    { id: 'phonepe', name: 'PhonePe', color: '#5f259f' },
    { id: 'paytm', name: 'Paytm', color: '#00baf2' },
];

export function UPIPayment({ amount, onSuccess }: UPIPaymentProps) {
    const [step, setStep] = useState<'scan' | 'processing' | 'success'>('scan');
    const [methodMode, setMethodMode] = useState<'qr' | 'otp'>('qr');
    const [otpSent, setOtpSent] = useState(false);
    const [expectedOtp, setExpectedOtp] = useState(() => generateOtpCode());
    const [otpValue, setOtpValue] = useState('');
    const [otpError, setOtpError] = useState('');

    const upiUri = `upi://pay?pa=smartpark@okaxis&pn=Smart%20Park&am=${amount.toFixed(2)}&cu=INR&tn=${encodeURIComponent('Smart Park Parking Fee')}`;

    const handleSimulateScan = () => {
        setStep('processing');
        setTimeout(() => {
            setStep('success');
            setTimeout(onSuccess, 1500);
        }, 2500);
    };

    const handleSendOtp = () => {
        const freshOtp = generateOtpCode();
        setExpectedOtp(freshOtp);
        setOtpValue('');
        setOtpError('');
        setOtpSent(true);
    };

    const handleVerifyOtp = () => {
        if (otpValue.length < 6) {
            setOtpError('Please enter the complete 6-digit OTP.');
            return;
        }
        if (otpValue !== expectedOtp) {
            setOtpError('Invalid OTP code. Check the 6-digit code shown above and try again.');
            return;
        }
        setOtpError('');
        handleSimulateScan();
    };

    return (
        <Card className="overflow-hidden border-2 border-primary/20 shadow-glow-sm bg-card text-card-foreground">
            <div className="p-6 space-y-6">
                <AnimatePresence mode="wait">
                    {step === 'scan' && (
                        <motion.div
                            key="scan"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            className="space-y-5 text-center"
                        >
                            <div className="flex flex-col items-center gap-2">
                                <div className="flex items-center gap-2 px-3 py-1 bg-primary/10 rounded-full text-primary text-[10px] font-bold uppercase tracking-widest">
                                    <ShieldCheck className="w-3 h-3" />
                                    Secure BHIM UPI & OTP
                                </div>
                                <h3 className="text-lg font-bold text-foreground">
                                    {methodMode === 'qr' ? 'Scan Real QR to Pay' : 'Authorize via 6-Digit OTP'}
                                </h3>
                            </div>

                            {/* Payment Mode Toggle: Real QR Code OR OTP */}
                            <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-muted border border-border max-w-xs mx-auto">
                                <button
                                    type="button"
                                    onClick={() => setMethodMode('qr')}
                                    className={`h-9 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                                        methodMode === 'qr'
                                            ? 'bg-card text-foreground shadow-sm border border-border'
                                            : 'text-muted-foreground hover:text-foreground'
                                    }`}
                                >
                                    <QrCode className="w-3.5 h-3.5 text-primary" />
                                    QR Code
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setMethodMode('otp')}
                                    className={`h-9 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                                        methodMode === 'otp'
                                            ? 'bg-card text-foreground shadow-sm border border-border'
                                            : 'text-muted-foreground hover:text-foreground'
                                    }`}
                                >
                                    <KeyRound className="w-3.5 h-3.5 text-primary" />
                                    OTP Verify
                                </button>
                            </div>

                            {methodMode === 'qr' ? (
                                <>
                                    {/* Real Scannable UPI QR Code */}
                                    <div className="flex flex-col items-center gap-3">
                                        <div
                                            className="relative group cursor-pointer mx-auto inline-block"
                                            onClick={handleSimulateScan}
                                        >
                                            <div className="absolute inset-0 bg-primary/5 rounded-3xl blur-xl group-hover:bg-primary/20 transition-colors" />
                                            <div className="relative">
                                                <RealQRCode
                                                    value={upiUri}
                                                    size={196}
                                                    alt={`UPI Payment QR for ₹${amount.toFixed(2)}`}
                                                    frameClassName="rounded-3xl p-4 border-2 border-primary/15 shadow-xl"
                                                />
                                                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 bg-white/85 backdrop-blur-sm transition-opacity rounded-3xl">
                                                    <p className="text-primary font-bold text-sm">Confirm Payment</p>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex items-center justify-center gap-2">
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                onClick={() => void downloadQrDataUrl(upiUri, `smartpark-upi-${amount.toFixed(0)}.png`)}
                                                className="h-8 text-xs font-semibold gap-1.5"
                                            >
                                                <Download className="w-3.5 h-3.5" />
                                                Save QR
                                            </Button>
                                            <Button
                                                type="button"
                                                size="sm"
                                                onClick={handleSimulateScan}
                                                className="h-8 text-xs font-semibold"
                                            >
                                                I&apos;ve Paid ₹{amount.toFixed(2)}
                                            </Button>
                                        </div>
                                    </div>

                                    <div className="space-y-3 pt-1">
                                        <p className="text-sm text-muted-foreground">Or pay using installed apps</p>
                                        <div className="grid grid-cols-3 gap-3">
                                            {UPI_APPS.map((app) => (
                                                <button
                                                    type="button"
                                                    key={app.id}
                                                    onClick={handleSimulateScan}
                                                    className="flex flex-col items-center gap-2 p-3 rounded-xl border border-border hover:border-primary/50 hover:bg-primary/5 transition-all"
                                                >
                                                    <div
                                                        className="w-10 h-10 rounded-full flex items-center justify-center text-white text-xs font-black"
                                                        style={{ backgroundColor: app.color }}
                                                    >
                                                        {app.name[0]}
                                                    </div>
                                                    <span className="text-[10px] font-bold text-muted-foreground uppercase">{app.name}</span>
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </>
                            ) : (
                                <div className="rounded-2xl border border-border bg-muted/40 p-5 space-y-4">
                                    {!otpSent ? (
                                        <>
                                            <p className="text-sm text-muted-foreground">
                                                Prefer not to scan? Generate a one-time 6-digit verification code to approve <span className="font-bold text-foreground">₹{amount.toFixed(2)}</span>.
                                            </p>
                                            <Button type="button" onClick={handleSendOtp} className="w-full h-11 font-bold">
                                                Send 6-Digit Payment OTP
                                            </Button>
                                        </>
                                    ) : (
                                        <>
                                            <div className="px-3 py-2 rounded-xl bg-primary/10 border border-primary/20 text-xs text-foreground flex items-center justify-between">
                                                <span className="text-muted-foreground font-medium">Your verification OTP:</span>
                                                <span className="font-mono font-black tracking-widest text-primary text-sm">{expectedOtp}</span>
                                            </div>

                                            <div className="flex justify-center py-1">
                                                <InputOTP
                                                    maxLength={6}
                                                    value={otpValue}
                                                    onChange={(val) => {
                                                        setOtpValue(val);
                                                        if (otpError) setOtpError('');
                                                    }}
                                                >
                                                    <InputOTPGroup>
                                                        <InputOTPSlot index={0} />
                                                        <InputOTPSlot index={1} />
                                                        <InputOTPSlot index={2} />
                                                        <InputOTPSlot index={3} />
                                                        <InputOTPSlot index={4} />
                                                        <InputOTPSlot index={5} />
                                                    </InputOTPGroup>
                                                </InputOTP>
                                            </div>

                                            {otpError && (
                                                <p className="text-xs font-semibold text-destructive">{otpError}</p>
                                            )}

                                            <div className="flex items-center gap-2">
                                                <Button type="button" variant="outline" onClick={handleSendOtp} className="h-11 font-semibold">
                                                    Resend
                                                </Button>
                                                <Button type="button" onClick={handleVerifyOtp} className="flex-1 h-11 font-bold">
                                                    Verify & Pay ₹{amount.toFixed(2)}
                                                </Button>
                                            </div>
                                        </>
                                    )}
                                </div>
                            )}
                        </motion.div>
                    )}

                    {step === 'processing' && (
                        <motion.div
                            key="processing"
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 1.1 }}
                            className="py-12 flex flex-col items-center text-center gap-6"
                        >
                            <div className="relative">
                                <div className="absolute inset-0 bg-primary/20 blur-2xl rounded-full" />
                                <Loader2 className="w-16 h-16 text-primary animate-spin relative" strokeWidth={3} />
                            </div>
                            <div>
                                <h3 className="text-xl font-bold text-foreground">Waiting for payment</h3>
                                <p className="text-muted-foreground mt-1">Confirming your transaction securely</p>
                            </div>
                        </motion.div>
                    )}

                    {step === 'success' && (
                        <motion.div
                            key="success"
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="py-12 flex flex-col items-center text-center gap-4"
                        >
                            <div className="w-20 h-20 rounded-full bg-success/20 flex items-center justify-center">
                                <CheckCircle2 className="w-12 h-12 text-success" strokeWidth={3} />
                            </div>
                            <h3 className="text-xl font-bold text-foreground">Digital Payment Received!</h3>
                            <p className="text-muted-foreground">Transaction ID: UPI_{Math.random().toString(36).substr(2, 9).toUpperCase()}</p>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            <div className="bg-muted/50 p-4 border-t border-border flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <Smartphone className="w-4 h-4 text-muted-foreground" />
                    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">QR & OTP Payment Enabled</span>
                </div>
                <ChevronRight className="w-4 h-4 text-muted-foreground" />
            </div>
        </Card>
    );
}
