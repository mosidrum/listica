/**
 * Unified Design System Export
 * 
 * This module exports all design system tokens for the Listica app.
 * 
 * Requirements addressed:
 * - 2.1: Color palette with neutral base and accent colors
 * - 2.2: 8-point spacing grid system
 * - 2.3: Typography hierarchy (title, subtitle, body, caption, label)
 * - 2.5: Soft shadows for elevation
 * - 2.6: Rounded corners on interactive elements
 * - 7.5: Animation timing constants
 */

export { colors } from './colors';
export { spacing } from './spacing';
export { typography } from './typography';
export { shadows } from './shadows';
export { borderRadius } from './borderRadius';
export { animation } from './animation';

// Re-export as a single theme object for convenience
export const theme = {
  colors: require('./colors').colors,
  spacing: require('./spacing').spacing,
  typography: require('./typography').typography,
  shadows: require('./shadows').shadows,
  borderRadius: require('./borderRadius').borderRadius,
  animation: require('./animation').animation,
} as const;
