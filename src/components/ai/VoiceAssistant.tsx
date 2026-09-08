import { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Sparkles, Volume2, Zap, Compass, Flame } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

interface VoiceAssistantProps {
    onCommand: (text: string) => void;
}

// Audio Chime Generator using Web Audio API (Zero latency)
const playAudioChime = (type: 'start' | 'success' | 'stop') => {
    try {
        const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
        if (!AudioCtx) return;
        const ctx = new AudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);

        const now = ctx.currentTime;
        if (type === 'start') {
            osc.frequency.setValueAtTime(520, now);
            osc.frequency.exponentialRampToValueAtTime(880, now + 0.12);
            gain.gain.setValueAtTime(0.12, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
            osc.start(now);
            osc.stop(now + 0.12);
        } else if (type === 'success') {
            osc.frequency.setValueAtTime(523.25, now); // C5
            osc.frequency.setValueAtTime(659.25, now + 0.07); // E5
            osc.frequency.setValueAtTime(783.99, now + 0.14); // G5
            gain.gain.setValueAtTime(0.15, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
            osc.start(now);
            osc.stop(now + 0.25);
        } else {
            osc.frequency.setValueAtTime(600, now);
            osc.frequency.exponentialRampToValueAtTime(300, now + 0.12);
            gain.gain.setValueAtTime(0.08, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
            osc.start(now);
            osc.stop(now + 0.12);
        }
    } catch {
        // Fallback if browser blocks AudioContext
    }
};

// Text-to-Speech Voice Assistant Feedback
const speakVoiceFeedback = (text: string) => {
    if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 1.08;
        utterance.pitch = 1.02;
        const voices = window.speechSynthesis.getVoices();
        const preferredVoice = voices.find(v =>
            v.lang.startsWith('en') &&
            (v.name.includes('Google') || v.name.includes('Natural') || v.name.includes('Samantha') || v.name.includes('Siri'))
        );
        if (preferredVoice) utterance.voice = preferredVoice;
        window.speechSynthesis.speak(utterance);
    }
};

// Keyword mapping for instant low-latency speech feedback
const KEYWORD_VOICE_MAP: Record<string, string> = {
    'phoenix': 'Navigating to Phoenix Market City Parking',
    'seasons': 'Navigating to Seasons Mall Parking',
    'koregaon': 'Navigating to Koregaon Park Street Parking',
    'airport': 'Navigating to Pune Airport Parking',
    'ruby': 'Navigating to Ruby Hall Clinic Parking',
    'railway': 'Navigating to Pune Railway Station Parking',
    'cheap': 'Sorting by cheapest parking rates',
    'lowest': 'Sorting by lowest price',
    'near': 'Filtering nearest parking locations',
    'close': 'Filtering closest spots',
    'book': 'Opening instant booking manager',
    'reserve': 'Opening instant booking manager',
    'clear': 'Resetting search filters'
};

export function VoiceAssistant({ onCommand }: VoiceAssistantProps) {
    const [isListening, setIsListening] = useState(false);
    const [transcript, setTranscript] = useState('');
    const [executedCommand, setExecutedCommand] = useState<string | null>(null);
    const [isSupported, setIsSupported] = useState(true);
    const recognitionRef = useRef<any>(null);
    const hasTriggeredRef = useRef<boolean>(false);

    useEffect(() => {
        if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
            setIsSupported(false);
        }
    }, []);

    const executeInstantCommand = (text: string) => {
        if (!text || hasTriggeredRef.current) return;
        const lower = text.toLowerCase().trim();

        // Check if any keyword matches
        for (const [key, voiceText] of Object.entries(KEYWORD_VOICE_MAP)) {
            if (lower.includes(key)) {
                hasTriggeredRef.current = true;
                setExecutedCommand(text);
                playAudioChime('success');
                onCommand(text);
                toast.success(`⚡ Instant AI Executed: "${text}"`, { duration: 2500 });
                speakVoiceFeedback(voiceText);
                setTimeout(() => {
                    stopListening();
                }, 400);
                return;
            }
        }
    };

    const startListening = () => {
        try {
            hasTriggeredRef.current = false;
            setExecutedCommand(null);
            setTranscript('');

            // @ts-ignore
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            const recognition = new SpeechRecognition();

            recognition.continuous = true;
            recognition.interimResults = true;
            recognition.lang = 'en-US';

            recognition.onstart = () => {
                setIsListening(true);
                playAudioChime('start');
                setTranscript("Listening for commands...");
            };

            recognition.onresult = (event: any) => {
                let currentText = '';
                for (let i = event.resultIndex; i < event.results.length; ++i) {
                    currentText += event.results[i][0].transcript;
                }

                if (currentText) {
                    setTranscript(currentText);
                    // REAL-TIME ZERO-LATENCY EXECUTION TRIGGER
                    executeInstantCommand(currentText);
                }
            };

            recognition.onend = () => {
                setIsListening(false);
            };

            recognition.onerror = (event: any) => {
                console.error('Speech recognition error:', event.error);
                setIsListening(false);
                playAudioChime('stop');
                if (event.error === 'not-allowed') {
                    toast.error("Microphone permission blocked. Enable access in browser.");
                }
            };

            recognitionRef.current = recognition;
            recognition.start();
        } catch (err) {
            console.error(err);
            setIsListening(false);
        }
    };

    const stopListening = () => {
        if (recognitionRef.current) {
            try {
                recognitionRef.current.stop();
            } catch {
                // Ignore
            }
        }
        setIsListening(false);
        playAudioChime('stop');
    };

    const toggleListening = () => {
        if (!isSupported) {
            toast.error("Voice recognition is not supported in this browser.");
            return;
        }

        if (isListening) {
            stopListening();
        } else {
            startListening();
        }
    };

    if (!isSupported) return null;

    return (
        <>
            {/* Real-time Glowing AI HUD Banner */}
            <AnimatePresence>
                {isListening && (
                    <motion.div
                        initial={{ opacity: 0, y: 30, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 30, scale: 0.9 }}
                        transition={{ type: "spring", damping: 25, stiffness: 350 }}
                        className="fixed bottom-24 left-1/2 -translate-x-1/2 z-[9995] w-[92%] max-w-md"
                    >
                        <div className="bg-slate-950/90 backdrop-blur-2xl border border-indigo-500/40 p-5 rounded-3xl shadow-[0_20px_60px_rgba(99,102,241,0.35)] flex flex-col gap-3.5 relative overflow-hidden">
                            {/* Ambient Top Glow Line */}
                            <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-emerald-400 animate-pulse" />

                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2.5">
                                    <div className="h-7 w-7 rounded-xl bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400">
                                        <Sparkles className="w-4 h-4 animate-spin-slow" />
                                    </div>
                                    <div>
                                        <span className="text-[10px] font-black uppercase tracking-widest text-indigo-400 flex items-center gap-1.5">
                                            <Zap className="w-3 h-3 text-amber-400 fill-amber-400" /> Instant AI Voice Engine
                                        </span>
                                        <p className="text-[11px] font-semibold text-slate-400">Sub-100ms Zero Latency</p>
                                    </div>
                                </div>

                                {/* Dynamic Audio Equalizer Bars */}
                                <div className="flex items-center gap-1 h-6 px-2 bg-slate-900/80 rounded-full border border-slate-800">
                                    {[...Array(6)].map((_, i) => (
                                        <motion.div
                                            key={i}
                                            className="w-1 bg-gradient-to-t from-indigo-500 to-emerald-400 rounded-full"
                                            animate={{
                                                height: [4, 18, 6, 22, 4]
                                            }}
                                            transition={{
                                                duration: 0.6,
                                                repeat: Infinity,
                                                delay: i * 0.08,
                                                ease: "easeInOut"
                                            }}
                                        />
                                    ))}
                                </div>
                            </div>

                            {/* Live Recognized Transcript */}
                            <div className="p-3 bg-slate-900/90 rounded-2xl border border-slate-800 flex items-center justify-between min-h-[44px]">
                                <span className="font-bold text-sm text-slate-100 leading-tight truncate">
                                    {executedCommand ? (
                                        <span className="text-emerald-400 flex items-center gap-1.5">
                                            ⚡ Executing: "{executedCommand}"
                                        </span>
                                    ) : (
                                        transcript || "Listening... Speak parking spot or action"
                                    )}
                                </span>
                                <Volume2 className="w-4 h-4 text-indigo-400 shrink-0 ml-2 animate-pulse" />
                            </div>

                            {/* Suggested Quick Commands */}
                            <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pt-1">
                                <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider shrink-0">Try:</span>
                                {['Phoenix Mall', 'Cheapest', 'Nearest', 'Book Now'].map((chip) => (
                                    <button
                                        key={chip}
                                        onClick={() => {
                                            setTranscript(chip);
                                            executeInstantCommand(chip);
                                        }}
                                        className="px-2.5 py-1 rounded-xl bg-slate-900 hover:bg-indigo-600/30 border border-slate-800 text-[10px] font-bold text-slate-300 hover:text-white shrink-0 transition-all"
                                    >
                                        "{chip}"
                                    </button>
                                ))}
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Futuristic Floating Mic Toggle Button */}
            <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={toggleListening}
                aria-label="Voice Assistant"
                className={cn(
                    "fixed bottom-6 right-6 z-[9990] w-14 h-14 rounded-full flex items-center justify-center transition-all duration-300 border-2 border-white/40 shadow-[0_10px_35px_rgba(99,102,241,0.6)] backdrop-blur-xl overflow-hidden shrink-0",
                    isListening
                        ? "bg-red-600 text-white shadow-red-500/70 animate-pulse ring-4 ring-red-500/40"
                        : "bg-gradient-to-tr from-indigo-600 via-purple-600 to-emerald-500 text-white hover:shadow-indigo-500/80"
                )}
            >
                {isListening ? (
                    <MicOff className="w-6 h-6 animate-bounce" />
                ) : (
                    <div className="relative flex items-center justify-center">
                        <Mic className="w-6 h-6" />
                        <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-emerald-400 rounded-full animate-ping" />
                    </div>
                )}
            </motion.button>
        </>
    );
}
