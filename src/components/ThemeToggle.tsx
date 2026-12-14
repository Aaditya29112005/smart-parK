import { Sun, Moon, Monitor } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTheme, ThemePreference } from '@/components/ThemeProvider';
import { cn } from '@/lib/utils';

interface ThemeToggleProps {
  className?: string;
}

export function ThemeToggle({ className }: ThemeToggleProps) {
  const { resolvedTheme, toggleRenderedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';

  return (
    <Button
      type="button"
      variant="outline"
      size="icon"
      onClick={toggleRenderedTheme}
      aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      className={cn(
        'h-9 w-9 rounded-full border-border bg-card text-foreground hover:bg-muted transition-colors shrink-0',
        className
      )}
    >
      {isDark ? (
        <Sun className="w-4 h-4 text-amber-400" aria-hidden="true" />
      ) : (
        <Moon className="w-4 h-4 text-foreground" aria-hidden="true" />
      )}
    </Button>
  );
}

export function ThemeSelector() {
  const { preference, systemTheme, setPreference } = useTheme();

  const options: { id: ThemePreference; label: string; icon: typeof Monitor; note?: string }[] = [
    { id: 'system', label: `System`, note: `(${systemTheme})`, icon: Monitor },
    { id: 'light', label: 'Light', icon: Sun },
    { id: 'dark', label: 'Dark', icon: Moon },
  ];

  return (
    <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-muted border border-border">
      {options.map((opt) => {
        const active = preference === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            aria-pressed={active}
            onClick={() => setPreference(opt.id)}
            className={cn(
              'flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-lg text-xs font-semibold transition-all',
              active
                ? 'bg-card text-foreground shadow-sm border border-border'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            <opt.icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{opt.label}</span>
            {opt.note && (
              <span className="hidden sm:inline text-[10px] text-muted-foreground capitalize">
                {opt.note}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
