import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { Colors, Spacing, BorderRadius, FontSizes } from '../../constants/theme';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'secondary' | 'success' | 'warning' | 'destructive' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  style?: ViewStyle;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'default',
  size = 'md',
  style,
}) => {
  const getBackgroundColor = () => {
    switch (variant) {
      case 'secondary':
        return Colors.secondary;
      case 'success':
        return Colors.success;
      case 'warning':
        return Colors.warning;
      case 'destructive':
        return Colors.destructive;
      case 'outline':
        return 'transparent';
      default:
        return Colors.primary;
    }
  };

  const getTextColor = () => {
    switch (variant) {
      case 'secondary':
        return Colors.secondaryForeground;
      case 'success':
        return Colors.successForeground;
      case 'warning':
        return Colors.warningForeground;
      case 'destructive':
        return Colors.destructiveForeground;
      case 'outline':
        return Colors.foreground;
      default:
        return Colors.primaryForeground;
    }
  };

  const getPadding = () => {
    switch (size) {
      case 'sm':
        return { paddingVertical: 2, paddingHorizontal: Spacing.xs };
      case 'lg':
        return { paddingVertical: Spacing.xs, paddingHorizontal: Spacing.md };
      default:
        return { paddingVertical: 4, paddingHorizontal: Spacing.sm };
    }
  };

  const getFontSize = () => {
    switch (size) {
      case 'sm':
        return FontSizes.xs;
      case 'lg':
        return FontSizes.md;
      default:
        return FontSizes.sm;
    }
  };

  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: getBackgroundColor(),
          borderWidth: variant === 'outline' ? 1 : 0,
          borderColor: Colors.border,
          ...getPadding(),
        },
        style,
      ]}
    >
      <Text
        style={[
          styles.text,
          {
            color: getTextColor(),
            fontSize: getFontSize(),
          },
        ]}
      >
        {children}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    borderRadius: BorderRadius.full,
    alignSelf: 'flex-start',
  },
  text: {
    fontWeight: '500',
  },
});
