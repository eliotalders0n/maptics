import { extendTheme } from "@chakra-ui/react";
import { colors } from "./tokens/colors";
import { typography } from "./tokens/typography";
import { spacing } from "./tokens/spacing";
import { radius } from "./tokens/radius";
import { shadows } from "./tokens/shadows";
import { breakpoints } from "./tokens/breakpoints";

export const theme = extendTheme({
  colors: {
    brand: {
      50: "#eff6ff",
      100: "#dbeafe",
      200: "#bfdbfe",
      300: "#93c5fd",
      400: "#60a5fa",
      500: colors.brand.primary,
      600: "#2563eb",
      700: "#1d4ed8",
      800: "#1e40af",
      900: "#1e3a8a",
    },
    secondary: {
      500: colors.brand.secondary,
    },
    success: { 500: colors.semantic.success },
    warning: { 500: colors.semantic.warning },
    danger: { 500: colors.semantic.danger },
    info: { 500: colors.semantic.info },
  },
  fonts: {
    heading: typography.fontFamily.primary,
    body: typography.fontFamily.primary,
    mono: typography.fontFamily.mono,
  },
  fontWeights: {
    normal: typography.weight.regular,
    medium: typography.weight.medium,
    semibold: typography.weight.semibold,
    bold: typography.weight.bold,
    extrabold: typography.weight.extrabold,
  },
  letterSpacings: {
    tighter: typography.letterSpacing.tighter,
    tight: typography.letterSpacing.tight,
    normal: typography.letterSpacing.normal,
    wide: typography.letterSpacing.wide,
    wider: typography.letterSpacing.wider,
    widest: typography.letterSpacing.widest,
  },
  space: {
    xs: `${spacing.xs}px`,
    sm: `${spacing.sm}px`,
    md: `${spacing.md}px`,
    lg: `${spacing.lg}px`,
    xl: `${spacing.xl}px`,
    xxl: `${spacing.xxl}px`,
    xxxl: `${spacing.xxxl}px`,
  },
  radii: {
    sm: `${radius.sm}px`,
    md: `${radius.md}px`,
    lg: `${radius.lg}px`,
    pill: `${radius.pill}px`,
  },
  shadows: {
    sm: shadows.sm,
    md: shadows.md,
    lg: shadows.lg,
  },
  breakpoints: {
    sm: `${breakpoints.mobile}px`,
    md: `${breakpoints.tablet}px`,
    lg: `${breakpoints.laptop}px`,
    xl: `${breakpoints.desktop}px`,
  },
});
