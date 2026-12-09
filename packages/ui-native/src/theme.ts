import { tokens } from '@skydrop/shared';

// Single source of theme values, built from the shared Patang design tokens.
export const theme = {
  colors: tokens.colors,
  modes: tokens.modes,
  radius: tokens.radius,
  spacing: tokens.spacing,
  font: tokens.font,
  // Spacing scale on the 8px grid: space(2) = 16.
  space: (n: number) => n * tokens.spacing.grid,
} as const;

export type Theme = typeof theme;
export type DeliveryMode = keyof typeof tokens.modes;
