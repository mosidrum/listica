import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';
import { typography } from '../theme/typography';
import { shadows } from '../theme/shadows';
import { borderRadius } from '../theme/borderRadius';
import { animation } from '../theme/animation';

export interface ToastProps {
  message: string;
  type?: 'success' | 'error' | 'info';
  visible: boolean;
  onDismiss: () => void;
  duration?: number;
}

const TYPE_CONFIG = {
  success: { icon: '✓', bg: colors.primary, iconBg: 'rgba(255,255,255,0.2)' },
  error: { icon: '✕', bg: colors.error, iconBg: 'rgba(255,255,255,0.2)' },
  info: { icon: 'ℹ', bg: colors.textPrimary, iconBg: 'rgba(255,255,255,0.15)' },
} as const;

export const Toast: React.FC<ToastProps> = ({
  message,
  type = 'info',
  visible,
  onDismiss,
  duration = 3000,
}) => {
  const insets = useSafeAreaInsets();
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(60)).current;
  const dismissTimer = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (visible) {
      if (dismissTimer.current) clearTimeout(dismissTimer.current);

      Animated.parallel([
        Animated.timing(opacity, {
          toValue: 1,
          duration: animation.fast,
          useNativeDriver: true,
        }),
        Animated.spring(translateY, {
          toValue: 0,
          friction: 8,
          tension: 80,
          useNativeDriver: true,
        }),
      ]).start();

      dismissTimer.current = setTimeout(handleDismiss, duration);
    } else {
      Animated.parallel([
        Animated.timing(opacity, {
          toValue: 0,
          duration: animation.fast,
          useNativeDriver: true,
        }),
        Animated.timing(translateY, {
          toValue: 60,
          duration: animation.fast,
          useNativeDriver: true,
        }),
      ]).start();
    }

    return () => {
      if (dismissTimer.current) clearTimeout(dismissTimer.current);
    };
  }, [visible, duration]);

  const handleDismiss = () => {
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 0,
        duration: animation.fast,
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: 60,
        duration: animation.fast,
        useNativeDriver: true,
      }),
    ]).start(() => onDismiss());
  };

  const { icon, bg, iconBg } = TYPE_CONFIG[type];
  const bottomOffset = insets.bottom > 0 ? insets.bottom + spacing.sm : spacing.xl;

  return (
    <Animated.View
      style={[
        styles.container,
        {
          bottom: bottomOffset,
          opacity,
          transform: [{ translateY }],
        },
      ]}
      pointerEvents="none"
    >
      <View style={[styles.toast, { backgroundColor: bg }]}>
        <View style={[styles.iconWrap, { backgroundColor: iconBg }]}>
          <Text style={styles.icon}>{icon}</Text>
        </View>
        <Text style={styles.message} numberOfLines={2}>{message}</Text>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: spacing.lg,
    right: spacing.lg,
    zIndex: 9999,
    alignItems: 'center',
  },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    paddingVertical: spacing.sm + 4,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.pill,
    gap: spacing.sm,
    ...shadows.xl,
  },
  iconWrap: {
    width: 28,
    height: 28,
    borderRadius: borderRadius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  icon: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  message: {
    ...typography.label,
    color: '#FFFFFF',
    flex: 1,
    fontSize: 14,
  },
});
