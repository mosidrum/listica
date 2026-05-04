import { colors } from './colors';

export const typography = {
  largeTitle: {
    fontSize: 32,
    fontWeight: '800' as const,
    lineHeight: 38,
    color: colors.textPrimary,
    letterSpacing: -0.5,
  },
  title: {
    fontSize: 24,
    fontWeight: '700' as const,
    lineHeight: 30,
    color: colors.textPrimary,
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 18,
    fontWeight: '600' as const,
    lineHeight: 24,
    color: colors.textPrimary,
  },
  body: {
    fontSize: 16,
    fontWeight: '400' as const,
    lineHeight: 23,
    color: colors.textPrimary,
  },
  label: {
    fontSize: 14,
    fontWeight: '600' as const,
    lineHeight: 19,
    color: colors.textPrimary,
  },
  caption: {
    fontSize: 12,
    fontWeight: '400' as const,
    lineHeight: 17,
    color: colors.textSecondary,
  },
  micro: {
    fontSize: 11,
    fontWeight: '500' as const,
    lineHeight: 15,
    color: colors.textTertiary,
  },
} as const;
