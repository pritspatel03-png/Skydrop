// BRAND-01 shared logo (web). Renders the brand SVGs served from /public/brand.
// Below 40 px any lockup collapses to the square mark (kit rule).

export type LogoVariant = 'mark' | 'horizontal' | 'stacked' | 'hub' | 'ops';
export type LogoTone = 'light' | 'dark' | 'mono-ink' | 'mono-white';

const BASE = `${import.meta.env.BASE_URL}brand`;

// Only the mark ships mono art; lockups are two-colour (dark/light) only.
function fileFor(variant: 'mark' | 'horizontal' | 'stacked' | 'hub' | 'ops', tone: LogoTone): string {
  if (variant === 'mark') return `skydrop-mark-${tone}.svg`;
  const duo = tone === 'light' || tone === 'mono-white' ? 'light' : 'dark';
  if (variant === 'horizontal') return `skydrop-logo-horizontal-${duo}.svg`;
  if (variant === 'stacked') return `skydrop-logo-stacked-${duo}.svg`;
  return `skydrop-logo-${variant}-${duo}.svg`; // hub | ops
}

export interface LogoProps {
  variant?: LogoVariant;
  tone?: LogoTone;
  /** Rendered height in px (width follows the art's aspect). */
  size?: number;
  className?: string;
}

export function Logo({ variant = 'mark', tone = 'dark', size = 32, className }: LogoProps) {
  const v = variant !== 'mark' && size < 40 ? 'mark' : variant;
  return (
    <img
      data-testid="brand-logo"
      src={`${BASE}/${fileFor(v, tone)}`}
      alt="SkyDrop"
      height={size}
      style={{ height: size, width: 'auto' }}
      className={className}
    />
  );
}
