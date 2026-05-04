/**
 * Design System Tokens Tests
 * 
 * Validates that all design tokens are properly exported and meet requirements:
 * - 2.1: Color palette with neutral base and accent colors
 * - 2.2: 8-point spacing grid system
 * - 2.3: Typography hierarchy
 * - 2.5: Shadow styles for elevation
 * - 2.6: Border radius constants
 * - 7.5: Animation timing constants
 */

import { colors, spacing, typography, shadows, borderRadius, animation, theme } from './index';

describe('Design System Tokens', () => {
  describe('Colors (Requirement 2.1)', () => {
    it('should export neutral base colors', () => {
      expect(colors.background).toBeDefined();
      expect(colors.surface).toBeDefined();
      expect(colors.surfaceVariant).toBeDefined();
    });

    it('should export text hierarchy colors', () => {
      expect(colors.textPrimary).toBeDefined();
      expect(colors.textSecondary).toBeDefined();
      expect(colors.textTertiary).toBeDefined();
      expect(colors.textDisabled).toBeDefined();
    });

    it('should export accent colors', () => {
      expect(colors.primary).toBeDefined();
      expect(colors.primaryDark).toBeDefined();
      expect(colors.primaryLight).toBeDefined();
    });

    it('should export semantic colors', () => {
      expect(colors.success).toBeDefined();
      expect(colors.error).toBeDefined();
      expect(colors.warning).toBeDefined();
    });

    it('should export border colors', () => {
      expect(colors.border).toBeDefined();
      expect(colors.borderFocus).toBeDefined();
      expect(colors.borderError).toBeDefined();
    });

    it('should export overlay colors', () => {
      expect(colors.overlay).toBeDefined();
      expect(colors.scrim).toBeDefined();
    });

    it('should have valid hex color values for solid colors', () => {
      const hexColorRegex = /^#[0-9A-F]{6}$/i;
      expect(colors.background).toMatch(hexColorRegex);
      expect(colors.surface).toMatch(hexColorRegex);
      expect(colors.primary).toMatch(hexColorRegex);
      expect(colors.success).toMatch(hexColorRegex);
      expect(colors.error).toMatch(hexColorRegex);
    });

    it('should have valid rgba color values for overlays', () => {
      const rgbaColorRegex = /^rgba\(\d+,\s*\d+,\s*\d+,\s*[\d.]+\)$/;
      expect(colors.overlay).toMatch(rgbaColorRegex);
      expect(colors.scrim).toMatch(rgbaColorRegex);
    });
  });

  describe('Spacing (Requirement 2.2)', () => {
    it('should export all spacing values', () => {
      expect(spacing.xs).toBeDefined();
      expect(spacing.sm).toBeDefined();
      expect(spacing.md).toBeDefined();
      expect(spacing.lg).toBeDefined();
      expect(spacing.xl).toBeDefined();
      expect(spacing.xxl).toBeDefined();
    });

    it('should follow 8-point grid system', () => {
      expect(spacing.xs % 4).toBe(0);
      expect(spacing.sm % 8).toBe(0);
      expect(spacing.md % 8).toBe(0);
      expect(spacing.lg % 8).toBe(0);
      expect(spacing.xl % 8).toBe(0);
      expect(spacing.xxl % 8).toBe(0);
    });

    it('should have ascending values', () => {
      expect(spacing.xs).toBeLessThan(spacing.sm);
      expect(spacing.sm).toBeLessThan(spacing.md);
      expect(spacing.md).toBeLessThan(spacing.lg);
      expect(spacing.lg).toBeLessThan(spacing.xl);
      expect(spacing.xl).toBeLessThan(spacing.xxl);
    });
  });

  describe('Typography (Requirement 2.3)', () => {
    it('should export all typography hierarchy levels', () => {
      expect(typography.title).toBeDefined();
      expect(typography.subtitle).toBeDefined();
      expect(typography.body).toBeDefined();
      expect(typography.caption).toBeDefined();
      expect(typography.label).toBeDefined();
    });

    it('should have fontSize, fontWeight, lineHeight, and color for each level', () => {
      const levels = ['title', 'subtitle', 'body', 'caption', 'label'] as const;
      levels.forEach(level => {
        expect(typography[level].fontSize).toBeDefined();
        expect(typography[level].fontWeight).toBeDefined();
        expect(typography[level].lineHeight).toBeDefined();
        expect(typography[level].color).toBeDefined();
      });
    });

    it('should have descending font sizes from title to caption', () => {
      expect(typography.title.fontSize).toBeGreaterThan(typography.subtitle.fontSize);
      expect(typography.subtitle.fontSize).toBeGreaterThan(typography.body.fontSize);
      expect(typography.body.fontSize).toBeGreaterThan(typography.caption.fontSize);
    });

    it('should have bold weight for title', () => {
      expect(typography.title.fontWeight).toBe('700');
    });

    it('should have semi-bold weight for subtitle and label', () => {
      expect(typography.subtitle.fontWeight).toBe('600');
      expect(typography.label.fontWeight).toBe('600');
    });

    it('should have regular weight for body and caption', () => {
      expect(typography.body.fontWeight).toBe('400');
      expect(typography.caption.fontWeight).toBe('400');
    });
  });

  describe('Shadows (Requirement 2.5)', () => {
    it('should export all shadow levels', () => {
      expect(shadows.sm).toBeDefined();
      expect(shadows.md).toBeDefined();
      expect(shadows.lg).toBeDefined();
    });

    it('should have valid React Native shadow properties', () => {
      const levels = ['sm', 'md', 'lg'] as const;
      levels.forEach(level => {
        expect(shadows[level].shadowColor).toBeDefined();
        expect(shadows[level].shadowOffset).toBeDefined();
        expect(shadows[level].shadowOffset.width).toBeDefined();
        expect(shadows[level].shadowOffset.height).toBeDefined();
        expect(shadows[level].shadowOpacity).toBeDefined();
        expect(shadows[level].shadowRadius).toBeDefined();
        expect(shadows[level].elevation).toBeDefined();
      });
    });

    it('should have increasing elevation values', () => {
      expect(shadows.sm.elevation).toBeLessThan(shadows.md.elevation);
      expect(shadows.md.elevation).toBeLessThan(shadows.lg.elevation);
    });

    it('should have increasing shadow opacity', () => {
      expect(shadows.sm.shadowOpacity).toBeLessThan(shadows.md.shadowOpacity);
      expect(shadows.md.shadowOpacity).toBeLessThan(shadows.lg.shadowOpacity);
    });
  });

  describe('Border Radius (Requirement 2.6)', () => {
    it('should export all border radius values', () => {
      expect(borderRadius.sm).toBeDefined();
      expect(borderRadius.md).toBeDefined();
      expect(borderRadius.lg).toBeDefined();
      expect(borderRadius.xl).toBeDefined();
      expect(borderRadius.round).toBeDefined();
    });

    it('should have ascending values', () => {
      expect(borderRadius.sm).toBeLessThan(borderRadius.md);
      expect(borderRadius.md).toBeLessThan(borderRadius.lg);
      expect(borderRadius.lg).toBeLessThan(borderRadius.xl);
      expect(borderRadius.xl).toBeLessThan(borderRadius.round);
    });

    it('should have round value for fully rounded elements', () => {
      expect(borderRadius.round).toBeGreaterThan(1000);
    });
  });

  describe('Animation (Requirement 7.5)', () => {
    it('should export all animation timing values', () => {
      expect(animation.fast).toBeDefined();
      expect(animation.normal).toBeDefined();
      expect(animation.slow).toBeDefined();
    });

    it('should have values within 200-400ms range', () => {
      expect(animation.fast).toBeGreaterThanOrEqual(200);
      expect(animation.fast).toBeLessThanOrEqual(400);
      expect(animation.normal).toBeGreaterThanOrEqual(200);
      expect(animation.normal).toBeLessThanOrEqual(400);
      expect(animation.slow).toBeGreaterThanOrEqual(200);
      expect(animation.slow).toBeLessThanOrEqual(400);
    });

    it('should have ascending values', () => {
      expect(animation.fast).toBeLessThan(animation.normal);
      expect(animation.normal).toBeLessThan(animation.slow);
    });
  });

  describe('Unified Theme Export', () => {
    it('should export theme object with all token categories', () => {
      expect(theme.colors).toBeDefined();
      expect(theme.spacing).toBeDefined();
      expect(theme.typography).toBeDefined();
      expect(theme.shadows).toBeDefined();
      expect(theme.borderRadius).toBeDefined();
      expect(theme.animation).toBeDefined();
    });

    it('should have matching values between individual and theme exports', () => {
      expect(theme.colors.primary).toBe(colors.primary);
      expect(theme.spacing.md).toBe(spacing.md);
      expect(theme.typography.title.fontSize).toBe(typography.title.fontSize);
      expect(theme.shadows.md.elevation).toBe(shadows.md.elevation);
      expect(theme.borderRadius.lg).toBe(borderRadius.lg);
      expect(theme.animation.normal).toBe(animation.normal);
    });
  });
});
