import { cn } from '@/lib/utils';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
  subtitle?: string;
  textClassName?: string;
  className?: string;
}

const sizeClasses = {
  sm: 'w-8 h-8 rounded-lg',
  md: 'w-9 h-9 rounded-xl',
  lg: 'w-12 h-12 rounded-2xl',
};

export function BrandLogo({
  size = 'md',
  showText = true,
  subtitle,
  textClassName,
  className,
}: BrandLogoProps) {
  return (
    <div className={cn('inline-flex items-center gap-2.5', className)}>
      <div
        className={cn(
          'bg-[#030811] p-1 flex items-center justify-center overflow-hidden shadow-sm border border-white/10 shrink-0',
          sizeClasses[size]
        )}
      >
        <img
          src="/smart-park-logo.jpg"
          alt="Smart Park logo"
          className="w-full h-full object-contain"
        />
      </div>
      {showText && (
        <div className="leading-tight">
          <span
            className={cn(
              'font-extrabold tracking-tight text-foreground block',
              size === 'sm' ? 'text-base' : size === 'lg' ? 'text-xl' : 'text-lg',
              textClassName
            )}
          >
            Smart Park
          </span>
          {subtitle && (
            <span className="text-[11px] font-medium text-muted-foreground block">
              {subtitle}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
