export const Colors = {
  primary: "#1a237e",
  primaryLight: "#3949ab",
  primaryForeground: "#ffffff",
  secondary: "#f9c846",
  secondaryDark: "#e6b83d",
  secondaryForeground: "#ffffff",

  // Role-specific colors
  passenger: {
    primary: "#1a237e",
    secondary: "#f9c846",
  },
  driver: {
    primary: "#15803d", // green-700
    secondary: "#22c55e", // green-500
  },
  admin: {
    primary: "#d97706", // amber-600
    secondary: "#f59e0b", // amber-500
  },

  // Status colors
  success: "#22c55e",
  successForeground: "#ffffff",
  warning: "#f59e0b",
  warningForeground: "#ffffff",
  error: "#ef4444",
  destructive: "#ef4444",
  destructiveForeground: "#ffffff",
  info: "#3b82f6",

  // Card colors
  card: "#ffffff",
  cardForeground: "#111827",

  // Neutrals
  foreground: "#111827",
  muted: "#f3f4f6",
  mutedForeground: "#6b7280",
  background: "#ffffff",
  surface: "#f9fafb",
  border: "#e5e7eb",
  textPrimary: "#111827",
  textSecondary: "#6b7280",
  textMuted: "#9ca3af",
  white: "#ffffff",
  black: "#000000",
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const BorderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
};

export const FontSizes = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 18,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const FontWeights = {
  regular: "400" as const,
  medium: "500" as const,
  semibold: "600" as const,
  bold: "700" as const,
};

export const Shadows = {
  sm: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.18,
    shadowRadius: 1.0,
    elevation: 1,
  },
  md: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  lg: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
    elevation: 8,
  },
};
