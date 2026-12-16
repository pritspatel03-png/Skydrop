import { Image, type ImageStyle, type StyleProp } from 'react-native';
import markLight from './brand/skydrop-mark-light-512.png';
import markDark from './brand/skydrop-mark-dark-512.png';
import markMonoInk from './brand/skydrop-mark-mono-ink-512.png';
import markMonoWhite from './brand/skydrop-mark-mono-white-512.png';
import horizLight from './brand/skydrop-logo-horizontal-light-2000.png';
import horizDark from './brand/skydrop-logo-horizontal-dark-2000.png';
import stackLight from './brand/skydrop-logo-stacked-light-1000.png';
import stackDark from './brand/skydrop-logo-stacked-dark-1000.png';

// BRAND-01 shared logo (React Native). PNG marks/lockups from the brand kit so
// no extra native SVG dependency is needed; vectors are used on the web build.
// Below 40 px any lockup collapses to the square mark (kit rule).

export type LogoVariant = 'mark' | 'horizontal' | 'stacked' | 'hub' | 'ops';
export type LogoTone = 'light' | 'dark' | 'mono-ink' | 'mono-white';

// aspect = width / height
const MARK = {
  light: markLight, dark: markDark, 'mono-ink': markMonoInk, 'mono-white': markMonoWhite,
} as const;
const HORIZ = { light: horizLight, dark: horizDark } as const;
const STACK = { light: stackLight, dark: stackDark } as const;

// tone for the two-colour lockups (no mono art ships for them)
const duoTone = (tone: LogoTone): 'light' | 'dark' => (tone === 'light' || tone === 'mono-white' ? 'light' : 'dark');

export interface LogoProps {
  variant?: LogoVariant;
  tone?: LogoTone;
  /** Rendered height in px (width follows the art's aspect). */
  size?: number;
  style?: StyleProp<ImageStyle>;
  testID?: string;
}

export function Logo({ variant = 'mark', tone = 'dark', size = 32, style, testID = 'brand-logo' }: LogoProps) {
  // hub/ops lockups have no RN raster; use the horizontal lockup.
  let v: 'mark' | 'horizontal' | 'stacked' = variant === 'hub' || variant === 'ops' ? 'horizontal' : variant;
  // Collapse to the mark when drawn small.
  if (v !== 'mark' && size < 40) v = 'mark';

  let source: number;
  let aspect: number;
  if (v === 'mark') {
    source = MARK[tone] ?? MARK.dark;
    aspect = 1;
  } else if (v === 'horizontal') {
    source = HORIZ[duoTone(tone)];
    aspect = 3.922;
  } else {
    source = STACK[duoTone(tone)];
    aspect = 1.115;
  }

  return (
    <Image
      testID={testID}
      source={source}
      resizeMode="contain"
      style={[{ height: size, width: Math.round(size * aspect) }, style]}
      accessibilityLabel="SkyDrop"
    />
  );
}
