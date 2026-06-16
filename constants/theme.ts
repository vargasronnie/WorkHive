// constants/theme.ts — GitHub-inspired Dark UI

export const Colors = {
  // Backgrounds — kept light (pastel aesthetic preserved)
  bg: "#FDF6F4", // warm off-white (main bg)
  bgSecondary: "#F3E8EA", // deeper blush pink
  bgTertiary: "#E4D9F0", // deeper lavender tint
  bgOverlay: "#D8EDE5", // deeper sage/mint tint

  // Borders — darker, clearly visible
  border: "#C4A8B8", // strong dusty rose border
  borderMuted: "#C8B8DC", // strong lavender border
  borderSubtle: "#A8CFC0", // strong sage border

  // Primary — deeper sage green
  primary: "#4A9B72", // deep sage green
  primaryHover: "#3A8A61", // even deeper sage
  primaryLight: "#6DB890", // medium mint green

  // Accent — deeper lavender purple
  accent: "#7A5AA8", // deep lavender
  accentLight: "#9470C0", // medium lavender
  accentMuted: "#7A5AA822", // deep lavender with opacity

  // Text — maximum contrast
  textPrimary: "#000000", // pure black
  textSecondary: "#111111", // almost pure black
  textMuted: "#222222", // very dark gray
  textOnPrimary: "#FFFFFF", // white on colored backgrounds
  textLink: "#4A1F80", // very deep dark lavender
  textCode: "#7A1530", // very deep dark rose

  // Status colors — darkened for visibility
  success: "#3A8A61", // deep sage green
  successBg: "#C8E8D8", // visible mint bg
  warning: "#B07820", // deep amber
  warningBg: "#F0DDB8", // visible peach bg
  error: "#A84858", // deep rose red
  errorBg: "#F0D0D5", // visible blush bg
  errorMuted: "#A8485822", // deep rose with opacity

  // Priority tags — darkened for visibility
  priorityHigh: "#A84858", // deep rose (high)
  priorityMed: "#B07820", // deep amber (medium)
  priorityLow: "#3A8A61", // deep sage (low)

  // Code tag bg
  codetag: "#DDD0EE", // visible lavender bg
} as const;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const Radius = {
  sm: 4,
  md: 6,
  lg: 8,
  xl: 12,
  full: 999,
} as const;

export const Shadow = {
  sm: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 2,
  },
  md: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 5,
  },
  lg: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.5,
    shadowRadius: 16,
    elevation: 10,
  },
} as const;
