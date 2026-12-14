import React, { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Check, Copy, KeyRound, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * Generates a 6-digit numeric OTP. Deterministic when a seed is provided with nonce=0,
 * allowing consistent initial gate OTPs per ticket/booking while supporting regeneration.
 */
export function generateOtpCode(seed?: string, nonce = 0): string {
  if (!seed && nonce === 0) {
    return String(Math.floor(100000 + Math.random() * 900000));
  }
  const input = `${seed ?? "SMARTPARK"}::${nonce}`;
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const sixDigits = 100000 + (Math.abs(hash) % 900000);
  return String(sixDigits);
}

/** Formats a 6-digit OTP into readable 3-3 groups ("482 910"). */
export function formatOtp(otp: string): string {
  const digits = otp.replace(/\D/g, "").slice(0, 6);
  if (digits.length <= 3) return digits;
  return `${digits.slice(0, 3)} ${digits.slice(3)}`;
}

/** Downloads a real PNG QR code image for the given payload. */
export async function downloadQrDataUrl(value: string, filename: string): Promise<void> {
  const dataUrl = await QRCode.toDataURL(value, {
    width: 512,
    margin: 2,
    errorCorrectionLevel: "M",
    color: {
      dark: "#000000",
      light: "#FFFFFF",
    },
  });
  const link = document.createElement("a");
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

interface RealQRCodeProps {
  value: string;
  size?: number;
  alt?: string;
  className?: string;
  frameClassName?: string;
}

/**
 * Renders a real, camera-scannable QR code on a guaranteed white quiet-zone frame
 * so scanners work reliably in both Light and Dark themes.
 */
export const RealQRCode: React.FC<RealQRCodeProps> = ({
  value,
  size = 192,
  alt = "Scannable QR Code",
  className,
  frameClassName,
}) => {
  const [dataUrl, setDataUrl] = useState<string>("");

  useEffect(() => {
    let cancelled = false;
    const payload = value.trim() || "SMARTPARK";

    QRCode.toDataURL(payload, {
      width: Math.max(size * 2, 320),
      margin: 2,
      errorCorrectionLevel: "M",
      color: {
        dark: "#000000",
        light: "#FFFFFF",
      },
    })
      .then((url) => {
        if (!cancelled) setDataUrl(url);
      })
      .catch((err) => {
        console.error("Failed to generate QR code:", err);
      });

    return () => {
      cancelled = true;
    };
  }, [value, size]);

  return (
    <div
      className={cn(
        "bg-white p-3 rounded-2xl border border-slate-200 shadow-sm inline-flex items-center justify-center",
        frameClassName
      )}
      style={{ width: size, height: size }}
    >
      {dataUrl ? (
        <img
          src={dataUrl}
          alt={alt}
          className={cn("w-full h-full object-contain select-none", className)}
        />
      ) : (
        <div className="w-full h-full rounded-lg bg-slate-100 animate-pulse" />
      )}
    </div>
  );
};

interface GateOtpPanelProps {
  seed: string;
  title?: string;
  subtitle?: string;
  className?: string;
}

/**
 * Shared 6-digit Gate OTP display card with copy & regenerate controls and countdown bar.
 */
export const GateOtpPanel: React.FC<GateOtpPanelProps> = ({
  seed,
  title = "Gate Entry OTP",
  subtitle = "Enter or share this 6-digit PIN at the barrier keypad if QR scanning isn't available",
  className,
}) => {
  const [nonce, setNonce] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(120);
  const [copied, setCopied] = useState(false);

  const otp = generateOtpCode(seed, nonce);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setNonce((n) => n + 1);
          return 120;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(otp);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard may be unavailable in restricted contexts
    }
  };

  const handleRefresh = () => {
    setNonce((n) => n + 1);
    setSecondsLeft(120);
  };

  const mins = Math.floor(secondsLeft / 60);
  const secs = String(secondsLeft % 60).padStart(2, "0");

  return (
    <div
      className={cn(
        "rounded-2xl border border-border bg-muted/40 p-5 text-center space-y-3",
        className
      )}
    >
      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-primary/10 text-primary text-[10px] font-bold uppercase tracking-widest">
        <KeyRound className="w-3 h-3" />
        {title}
      </div>

      <div className="flex items-center justify-center gap-2 py-2">
        {otp.split("").map((digit, idx) => (
          <span
            key={idx}
            className="w-10 h-12 rounded-xl border border-border bg-card text-foreground font-mono text-xl font-black flex items-center justify-center shadow-sm"
          >
            {digit}
          </span>
        ))}
      </div>

      <p className="text-xs text-muted-foreground leading-relaxed max-w-[260px] mx-auto">
        {subtitle}
      </p>

      <div className="flex items-center justify-center gap-2 pt-1">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleCopy}
          className="h-8 text-xs font-semibold gap-1.5"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
          {copied ? "Copied" : "Copy OTP"}
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={handleRefresh}
          className="h-8 text-xs font-semibold gap-1.5 text-muted-foreground hover:text-foreground"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          New ({mins}:{secs})
        </Button>
      </div>
    </div>
  );
};
