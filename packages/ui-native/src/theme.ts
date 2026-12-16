import { tokens } from '@skydrop/shared';

// Single source of theme values, built from the shared Patang design tokens.
// React Native loads each weight as its own family (see app/_layout.tsx);
// reference those exact keys, not the web family names in tokens.json.
const fonts = {
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
  heading: 'PlusJakartaSans_700Bold',
  headingX: 'PlusJakartaSans_800ExtraBold',
} as const;

export const theme = {
  colors: tokens.colors,
  hub: tokens.hub, // Patang palette for the counter-style hub app (S3-UI-01)
  modes: tokens.modes,
  radius: tokens.radius,
  spacing: tokens.spacing,
  font: { ...tokens.font, family: fonts.regular, heading: fonts.heading, families: fonts },
  fonts,
  motion: tokens.motion,
  // Spacing scale on the 8px grid: space(2) = 16.
  space: (n: number) => n * tokens.spacing.grid,
} as const;

export type Theme = typeof theme;
export type DeliveryMode = keyof typeof tokens.modes;
